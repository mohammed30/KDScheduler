import { ChangeDetectorRef, Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { schedulerQueryService } from './services/scheduler-query.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerComponent, DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { Task, tasksModel } from './models/tasks-model';
import { DateTime } from 'luxon';
import { Appointment } from 'devextreme/ui/scheduler';
import { forkJoin, take } from 'rxjs';
import { customerListModel, Resource } from './models/applicator-model';
import { accordionModel } from './models/accordion-model';
import { schedulerCommandService } from './services/scheduler-command.service';
import { DxAutocompleteComponent } from 'devextreme-angular';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { MatDialog } from '@angular/material/dialog';
import { InOfficeDialogComponent } from './In-office-dialog/In-office-dialog.component';

@Component({
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  animations: [appModuleAnimation()],
})
export class ScheduleComponent extends AppComponentBase {
  currentView = 'Week View';
  applicators: Resource[] = [];
  currentTasks: tasksModel[] = [];
  cancellTasks: tasksModel[] = [];
  draggingGroupName = 'tasksGroup';
  appointmentsData: Appointment[] = [];
  accordionData: accordionModel[] = [];
  startDate: Date;
  endDate: Date;
  searchCallOffs: string;
  searchCustomers: string;
  isAppointmentFeched = false;
  isCustomerDialogVisible = false;
  outStandingTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  currentDate: Date = new Date('2021-02-08T00:00:00.000Z'); //'2021-10-01T00:00:00.000Z'
  filteredOutstandingTasks: Task[] = [];
  filteredCancellationTasks: Task[] = [];
  customerList: customerListModel[] = [];
  filteredCustomerList: customerListModel[];
  selectedCustomer: customerListModel = new customerListModel();
  @ViewChild('customerAutocomplete', { static: true })
  customerAutocomplete!: DxAutocompleteComponent;
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
  @ViewChild(DxSchedulerComponent, { static: false }) scheduler!: DxSchedulerComponent;
  appointmentClassName = '.dx-scheduler-appointment';
  cellClassName = '.dx-scheduler-date-table-cell';
  crossScrollingEnabled = false;
  contextMenuItems = [];
  disabled = true;
  target: string;
  contextMenuTarget: any;

  constructor(
    injector: Injector,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private schedulerQueryService: schedulerQueryService,
    private schedulerCommandService: schedulerCommandService,
  ) {
    super(injector);
    this.getApplicators();
    this.onCurrentDateChange(this.currentDate);
    this.getTasks();
  }

  getTasks() {
    forkJoin({
      outstandingTasks: this.schedulerQueryService.getOutstandingCallOffs().pipe(take(1)),
      cancellationTasks: this.schedulerQueryService.getCancellationCallOffs().pipe(take(1)),
    }).subscribe({
      next: ({ outstandingTasks, cancellationTasks }) => {
        this.outStandingTasks = outstandingTasks.map((task: tasksModel) => ({
          id: task.id,
          text: task.callDesc,
        }));

        this.cancellationTasks = cancellationTasks.map((task: tasksModel) => ({
          id: task.id,
          text: task.callDesc,
        }));

        this.currentTasks = outstandingTasks;
        this.cancellTasks = cancellationTasks;

        this.filteredOutstandingTasks = [...this.outStandingTasks];
        this.filteredCancellationTasks = [...this.cancellationTasks];

        this.updateAccordionData();
      },
      error: (error) => {
        console.error(`An error occurred when fetching tasks: ${error}`);
      },
    });
  }

  filterCallOffs() {
    const searchTerm = this.searchCallOffs.toLowerCase();

    this.filteredOutstandingTasks = this.outStandingTasks.filter((task) =>
      task.text.toLowerCase().includes(searchTerm),
    );

    this.filteredCancellationTasks = this.cancellationTasks.filter((task) =>
      task.text.toLowerCase().includes(searchTerm),
    );

    if (this.filteredOutstandingTasks.length === 0 && this.filteredCancellationTasks.length === 0) {
      this.notify.warn('No tasks found for the given search term.');
      return;
    }

    this.updateAccordionData();
  }

  updateAccordionData() {
    this.accordionData = [
      {
        title: 'Outstanding Call-Offs',
        tasks: this.filteredOutstandingTasks.length ? this.filteredOutstandingTasks : this.outStandingTasks,
        isExpanded: this.filteredOutstandingTasks.length > 0,
      },
      {
        title: 'Cancellation Call-Offs',
        tasks: this.filteredCancellationTasks.length ? this.filteredCancellationTasks : this.cancellationTasks,
        isExpanded: this.filteredCancellationTasks.length > 0,
      },
    ];
  }

  getApplicators() {
    this.schedulerQueryService
      .getApplicators()
      .pipe(take(1))
      .subscribe({
        next: (applicators) => {
          this.applicators = applicators;
        },
      });
  }

  onCurrentDateChange(newDate: Date): void {
    this.isAppointmentFeched = false;
    this.currentDate = newDate;

    if (this.currentView === 'Week View') {
      this.startDate = DateTime.fromJSDate(newDate).startOf('week').toJSDate();
      this.endDate = DateTime.fromJSDate(newDate).endOf('week').toJSDate();
    } else {
      this.startDate = newDate;
      this.endDate = newDate;
    }

    const startDateISO = DateTime.fromJSDate(this.startDate).toFormat(this.DATE_FORMAT);
    const endDateISO = DateTime.fromJSDate(this.endDate).toFormat(this.DATE_FORMAT);

    this.getTasksByDateRange(startDateISO, endDateISO);
  }

  getTasksByDateRange(startDate: string, endDate: string) {
    this.schedulerQueryService
      .getTasksByDateRange(startDate, endDate, this.currentView)
      .pipe(take(1))
      .subscribe({
        next: (tasks) => {
          this.appointmentsData = [...tasks];
          this.customerList = tasks
            .map((task) => ({
              id: task.siteid,
              text: task.sitetext.includes(':') ? task.sitetext.split(':')[0].trim() : task.sitetext.trim(),
            }))
            .filter((value, index, self) => self.findIndex((item) => item.id === value.id) === index);

          this.cdr.detectChanges();
          this.isAppointmentFeched = true;
        },
        error: (error) => {
          this.l(error);
          this.isAppointmentFeched = true;
        },
      });
  }

  onAppointmentRendered(e: any) {
    const status = e.appointmentData.status;
    const noteCount = e.appointmentData.note_count;

    switch (status) {
      case 5:
        e.appointmentElement.style.backgroundColor = '#ca4b10';
        e.appointmentElement.style.color = 'white';
        break;
      case 6:
        e.appointmentElement.style.backgroundColor = '#2AA369';
        e.appointmentElement.style.color = 'white';
        break;
      case 10:
        e.appointmentElement.style.backgroundColor = '#ffc300';
        e.appointmentElement.style.color = 'black';
        break;
      default:
        e.appointmentElement.style.backgroundColor = '#7c5796';
        e.appointmentElement.style.color = 'white';
        break;
    }

    if (noteCount != null && noteCount > 0) {
      const badge = document.createElement('div');

      badge.style.top = '5px';
      badge.style.right = '5px';
      badge.style.width = '20px';
      badge.style.height = '20px';
      badge.style.color = 'white';
      badge.style.padding = '5px';
      badge.style.display = 'flex';
      badge.style.fontSize = '12px';
      badge.style.borderRadius = '50%';
      badge.style.alignItems = 'center';
      badge.style.position = 'absolute';
      badge.style.backgroundColor = 'red';
      badge.style.justifyContent = 'center';
      badge.textContent = noteCount.toString();

      e.appointmentElement.appendChild(badge);
    }
  }

  onAppointmentRemove = (e: DxSchedulerTypes.AppointmentDraggingRemoveEvent) => {
    this.onAppointmentDeleting(e);
  };

  onAppointmentDeleting($event: any) {
    const taskData = this.appointmentsData.find((task) => task.id === $event.appointmentData.id);
    if (taskData) {
      this.schedulerCommandService.getCallOffForEdit(taskData.id).subscribe({
        next: (model: any) => {
          this.schedulerCommandService.deleteCalloff(model.result).subscribe({
            next: () => {
              this.appointmentsData = this.appointmentsData.filter((task) => task.id !== $event.itemData.id);
              this.notify.success('Task removed successfully');
            },
            error: (error) => {
              this.notify.error('An error occurred when removing the task');
              console.error(`An error occurred when removing the task: ${error}`);
            },
          });
        },
        error: (error) => {
          this.notify.error('An error occurred when removing the task');
          console.error(`An error occurred when removing the task: ${error.message}`);
        },
      });
    }
  }

  onAppointmentAdd = (e: DxSchedulerTypes.AppointmentDraggingAddEvent) => {
    const taskIndex = this.currentTasks.findIndex((task) => task.id === e.fromData.id);
    const { startDate: appointmentStartDate, endDate: appointmentEndDate } = e.itemData;

    if (taskIndex < 0) {
      this.notify.warn('Task not found in outstanding Tasks');
      return;
    }

    const task = this.currentTasks[taskIndex];

    const taskEndDate = task.endDate ? new Date(task.endDate) : null;
    const taskStartDate = task.dateScheduled ? new Date(task.dateScheduled) : null;

    const appointmentStart = appointmentStartDate ? new Date(appointmentStartDate) : null;
    const appointmentEnd = appointmentEndDate ? new Date(appointmentEndDate) : null;

    if (this.isWeekend(appointmentStart) || this.isWeekend(appointmentEnd)) {
      this.notify.error('Cannot add appointment: The selected slot includes a weekend.');
      return;
    }

    const datesMatch =
      appointmentStart &&
      appointmentEnd &&
      taskStartDate &&
      taskEndDate &&
      appointmentStart.getTime() === taskStartDate.getTime() &&
      appointmentEnd.getTime() === taskEndDate.getTime();

    if (datesMatch) {
      this.filteredOutstandingTasks.splice(taskIndex, 1);
      this.appointmentsData.push(e.itemData);
    } else {
      this.notify.error(
        `Cannot add appointment: Start and end dates do not match the task's scheduled time. Task Start: ${taskStartDate?.toLocaleDateString()} - End: ${taskEndDate?.toLocaleDateString()}`,
      );
    }
  };

  isWeekend(date: Date | null): boolean {
    return date ? date.getDay() === 0 || date.getDay() === 6 : false;
  }

  onTaskDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onTaskDragEnd(e: DxDraggableTypes.DragEndEvent, panel: string) {
    if (e.toData) {
      e.cancel = true;
    }
  }

  onListDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.cancel = true;
  }

  onItemDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onItemDragEnd(e: DxDraggableTypes.DragEndEvent) {
    if (e.toData) {
      e.cancel = true;
    }
  }

  onCustomerSelected(event: any) {
    const selectedCustomerText = event.selectedItem?.text;
    if (selectedCustomerText) {
      this.selectedCustomer = this.customerList.find((c) => c.text === selectedCustomerText);
      if (this.selectedCustomer) {
        this.isCustomerDialogVisible = true;
      }
    }
  }

  filterCustomerList() {
    if (!this.searchCustomers) {
      this.filteredCustomerList = this.customerList;
      return;
    }
    const searchValue = this.searchCustomers.toLowerCase();
    this.filteredCustomerList = this.customerList.filter((customer) =>
      customer.text.toLowerCase().includes(searchValue),
    );
  }

  showAllCustomers(autocomplete: DxAutocompleteComponent) {
    this.filteredCustomerList = this.customerList;
    autocomplete.instance.open();
  }

  onCurrentViewChange($event: any) {
    this.currentView = $event;
  }

  onAppointmentContextMenu({ appointmentData, targetedAppointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    const scheduler = this.scheduler.instance;
    const resourceItems = this.applicators.map((item) => ({
      ...item,
      onItemClick: ({ itemData }) =>
        scheduler.updateAppointment(appointmentData, {
          ...appointmentData,
          ...{ roomId: [itemData.id] },
        }),
    }));
    this.target = this.appointmentClassName;
    this.disabled = false;
    this.contextMenuItems = [
      {
        text: 'Open',
        onItemClick: () => scheduler.showAppointmentPopup(appointmentData),
      },
      {
        text: 'Delete',
        onItemClick: () => scheduler.deleteAppointment(appointmentData),
      },
      {
        text: 'Repeat Weekly',
        beginGroup: true,
        onItemClick: () =>
          scheduler.updateAppointment(appointmentData, {
            startDate: targetedAppointmentData.startDate,
            recurrenceRule: 'FREQ=WEEKLY',
          }),
      },
      { text: 'Set Room', beginGroup: true, disabled: true },
      ...resourceItems,
    ];
  }

  onCellContextMenu({ cellData }: DxSchedulerTypes.CellContextMenuEvent): void {
    const scheduler = this.scheduler.instance;
    this.contextMenuTarget = cellData.cellElement;

    this.contextMenuItems = [
      {
        text: 'Schedule Call Off',
        onItemClick: () => this.openUnavailableDialog(cellData.startDate),
      },
      {
        text: 'Schedule In Office',
        onItemClick: () => this.openInOfficeDialog(cellData.startDate),
      },
      {
        text: 'Schedule Unavailable',
        onItemClick: () => this.openUnavailableDialog(cellData.startDate),
      },
      {
        text: 'New Appointment',
        onItemClick: () => scheduler.showAppointmentPopup({ startDate: cellData.startDate }, true),
      },
      {
        text: 'New Recurring Appointment',
        onItemClick: () =>
          scheduler.showAppointmentPopup({ startDate: cellData.startDate, recurrenceRule: 'FREQ=DAILY' }, true),
      },
      {
        text: 'Go to Today',
        onItemClick: () => {
          this.currentDate = new Date();
        },
      },
    ];
  }

  openInOfficeDialog(startDate: Date): void {
    const dialogRef = this.dialog.open(InOfficeDialogComponent, {
      width: '300px',
      height: '300px',
      data: { startDate: startDate, type: 'In Office' },
    });

    dialogRef.afterClosed().subscribe((result: string) => {
      if (result) {
        this.handleAppointmentScheduling(result, startDate);
      }
    });
  }

  openUnavailableDialog(startDate: Date): void {
    const dialogRef = this.dialog.open(InOfficeDialogComponent, {
      width: '300px',
      height: '300px',
      data: { startDate: startDate, type: 'Unavailable' },
    });

    dialogRef.afterClosed().subscribe((result: string) => {
      if (result) {
        this.handleAppointmentScheduling(result, startDate);
      }
    });
  }

  handleAppointmentScheduling(option: string, startDate: Date): void {
    const scheduler = this.scheduler.instance;
    let startTime = new Date(startDate);
    let endTime = new Date(startDate);

    switch (option) {
      case 'allDay':
        // Set the appointment to be "All Day"
        startTime.setHours(0, 0, 0, 0); // Start at 12:00 AM
        endTime.setHours(23, 59, 59, 999); // End at 11:59 PM
        scheduler.showAppointmentPopup(
          {
            startDate: startTime,
            endDate: endTime,
          },
          true,
        );
        break;
      case 'amOnly':
        // Set the appointment to be in AM period
        startTime.setHours(9, 0, 0, 0); // Start at 9:00 AM
        endTime.setHours(12, 0, 0, 0); // End at 12:00 PM
        scheduler.showAppointmentPopup(
          {
            startDate: startTime,
            endDate: endTime,
          },
          true,
        );
        break;
      case 'pmOnly':
        // Set the appointment to be in PM period
        startTime.setHours(13, 0, 0, 0); // Start at 1:00 PM
        endTime.setHours(17, 0, 0, 0); // End at 5:00 PM
        scheduler.showAppointmentPopup(
          {
            startDate: startTime,
            endDate: endTime,
          },
          true,
        );
        break;
      case 'available':
        // No action taken if 'Available' is chosen
        break;
    }
  }

  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }
}
