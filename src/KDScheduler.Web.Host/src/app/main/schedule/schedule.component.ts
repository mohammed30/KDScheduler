import { ChangeDetectorRef, Component, EventEmitter, Injector, OnDestroy, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { schedulerQueryService } from './services/scheduler-query.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerComponent, DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { AccordionDataUpdate, Task, tasksModel } from './models/tasks-model';
import { DateTime } from 'luxon';
import { forkJoin, switchMap, take, tap } from 'rxjs';
import { customerListModel, Resource } from './models/applicator-model';
import { accordionModel } from './models/accordion-model';
import { schedulerCommandService } from './services/scheduler-command.service';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { Appointment, appointmentUpdateModel, CalloffModel } from './models/calloff-model';

const cellClassName = '.dx-scheduler-date-table-cell';
const appointmentClassName = '.dx-scheduler-appointment';

@Component({
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  animations: [appModuleAnimation()],
})
export class ScheduleComponent extends AppComponentBase implements OnDestroy {
  @Output() onTaskSelected = new EventEmitter<number>();
  endDate: Date;
  startDate: Date;
  isFullScreen = false;
  popupForAddVisible = false;
  selectedTask: CalloffModel;
  isAppointmentFeched = false;
  currentView = 'Week View';
  applicators: Resource[] = [];
  outStandingTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  currentTasks: tasksModel[] = [];
  cancellTasks: tasksModel[] = [];
  customerList: customerListModel[];
  draggingGroupName = 'tasksGroup';
  appointmentsData: Appointment[] = [];
  highlightedCallOff: Appointment | null = null;
  accordionData: accordionModel[] = [];
  isPopupInOfficeVisible: boolean = false;
  outStandingTasksForPopup: tasksModel[] = [];
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
  currentDate: Date = new Date('2021-02-08T00:00:00.000Z');
  popupData: { startDate: Date; type: string } | null = null;
  @ViewChild(DxSchedulerComponent, { static: false }) scheduler!: DxSchedulerComponent;

  constructor(
    injector: Injector,
    private cdr: ChangeDetectorRef,
    private schedulerQueryService: schedulerQueryService,
    private schedulerCommandService: schedulerCommandService,
  ) {
    super(injector);
    this.onRefreshEvent();
  }

  getApplicatorIcon(e: any): string {
    const applicator = e.data as Resource;
    switch (applicator.applicatorId) {
      case 1:
        return '../../../assets/icons/applicator-standerd.svg';
      case 2:
        return '../../../assets/icons/applicato-trainer.svg';
      case 3:
        return '../../../assets/icons/applicator-trainee.svg';
      case 4:
        return '../../../assets/icons/applicator-contracts-mgr.svg';
      default:
        return '../../../assets/icons/applicator-standerd.svg';
    }
  }

  onRefreshEvent() {
    this.getTasks();
    this.getApplicators();
    this.onCurrentDateChange(this.currentDate);
  }

  getTasks() {
    forkJoin({
      outstandingTasks: this.schedulerQueryService.getOutstandingCallOffs().pipe(take(1)),
      cancellationTasks: this.schedulerQueryService.getCancellationCallOffs().pipe(take(1)),
    }).subscribe({
      next: ({ outstandingTasks, cancellationTasks }) => {
        this.outStandingTasksForPopup = outstandingTasks;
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

        this.updateAccordionData({
          filterCancellationTasks: this.cancellationTasks,
          filterOutStandingTasks: this.outStandingTasks,
        });
      },
      error: (error) => {
        console.error(`An error occurred when fetching tasks: ${error}`);
      },
    });
  }

  updateAccordionData(accordionDataUpdate: AccordionDataUpdate) {
    this.accordionData = [
      {
        title: 'Outstanding Call-Offs',
        tasks: accordionDataUpdate.filterOutStandingTasks,
        isExpanded: accordionDataUpdate.filterOutStandingTasks.length > 0,
      },
      {
        title: 'Cancellation Call-Offs',
        tasks: accordionDataUpdate.filterCancellationTasks,
        isExpanded: accordionDataUpdate.filterCancellationTasks.length > 0,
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

  getResourceColor(groupIndex: number): string {
    const resource = this.applicators[groupIndex];
    return resource?.color || 'transparent';
  }

  onCurrentDateChange(newDate: Date, callRef: number = 0): void {
    this.isAppointmentFeched = false;
    this.currentDate = newDate;

    switch (this.currentView) {
      case 'Week View':
        this.startDate = DateTime.fromJSDate(newDate).startOf('week').toJSDate();
        this.endDate = DateTime.fromJSDate(newDate).endOf('week').toJSDate();
        break;
      case 'Month View':
        this.startDate = DateTime.fromJSDate(newDate).startOf('month').toJSDate();
        this.endDate = DateTime.fromJSDate(newDate).endOf('month').toJSDate();
        break;
      default:
        this.startDate = newDate;
        this.endDate = newDate;
        break;
    }

    const startDateISO = DateTime.fromJSDate(this.startDate).toFormat(this.DATE_FORMAT);
    const endDateISO = DateTime.fromJSDate(this.endDate).toFormat(this.DATE_FORMAT);

    this.getTasksByDateRange(startDateISO, endDateISO, callRef);
  }

  getTasksByDateRange(startDate: string, endDate: string, callRef: number): void {
    this.fetchTasksAndCustomers(startDate, endDate, callRef)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.cdr.detectChanges();
          this.isAppointmentFeched = true;
        },
        error: (error) => {
          this.notify.error('An error occurred while fetching data');
          console.error(`An error occurred: ${error}`);
          this.isAppointmentFeched = true;
        },
      });
  }

  private fetchTasksAndCustomers(startDate: string, endDate: string, callRef: number) {
    return this.schedulerQueryService.getTasksByDateRange(startDate, endDate, this.currentView).pipe(
      tap((tasks) => {
        this.appointmentsData = [...tasks];
        if (callRef > 0) {
          const task = tasks.find((task) => task.callref === +callRef);
          if (task) {
            this.highlightedCallOff = task;
            this.updateSchedulerWithHighlight();
          }
        }
        console.log('Tasks:', this.appointmentsData);
      }),
      switchMap(() =>
        this.schedulerQueryService.getCustomersByDateRange(startDate, endDate).pipe(
          tap((customers) => {
            this.customerList = customers;
          }),
        ),
      ),
    );
  }

  onCallOffSearch(callRef: number): void {
    this.isAppointmentFeched = false;
    this.schedulerQueryService
      .getCallOffByReference(callRef)
      .pipe(take(1))
      .subscribe({
        next: (callOff) => {
          if (!callOff) {
            this.notify.warn('CallOff not found', 'Warning');
            this.isAppointmentFeched = true;
            return;
          }
          this.onCurrentDateChange(new Date(callOff.datescheduled), callRef);
        },
        error: (err) => console.error('Error fetching CallOff:', err),
      });
  }
  private isSchedulerRendered = false;

  private updateSchedulerWithHighlight(): void {
    if (this.highlightedCallOff) {
      // Use a timeout to ensure rendering completion
      setTimeout(() => {
        const schedulerElement = document.getElementById('scheduler'); // The Scheduler container
        if (!schedulerElement) {
          console.warn('Scheduler element not found.');
          return;
        }

        // Query the appointment element
        const appointmentElement = schedulerElement.querySelector(
          `.dx-scheduler-appointment[data-callref="${this.highlightedCallOff.callref}"]`,
        );

        if (appointmentElement) {
          // Highlight the appointment
          (appointmentElement as HTMLElement).style.border = '2px solid red';
          (appointmentElement as HTMLElement).style.borderRadius = '4px';

          // Scroll into view
          appointmentElement.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        } else {
          this.notify.error('Appointment element not found for callref:', `${this.highlightedCallOff.callref}`);
        }
      }, 500); // Adjust timeout as necessary
    }
  }

  onAppointmentRendered(e: any) {
    if (!e.appointmentData) return;
    if (e.appointmentData && e.appointmentData.callref === this.highlightedCallOff?.callref) {
      this.isSchedulerRendered = true; // Mark as rendered
    }

    const { status, typeId, noteCount, callref } = e.appointmentData;

    // Add data attribute for identification
    if (callref) {
      e.appointmentElement.setAttribute('data-callref', callref);
    }

    // Highlight the targeted call-off
    if (this.highlightedCallOff?.callref === callref) {
      e.appointmentElement.classList.add('highlighted-appointment');
    }

    // Clear previous styling
    e.appointmentElement.classList.remove(
      '!bg-completed',
      '!bg-partComplelte',
      '!bg-assigned',
      '!bg-purple-500',
      '!bg-meeting',
      '!text-white',
      '!text-black',
    );

    // Apply dynamic styles based on status/typeId
    switch (status) {
      case 5:
        console.log('this dont know what color:', e.appointmentData);
        e.appointmentElement.classList.add('!bg-purple-200', '!text-white');
        break;
      case 6:
        e.appointmentElement.classList.add('!bg-meeting', '!text-black');
        if (typeId === 10) {
          e.appointmentElement.classList.remove('!bg-meeting');
          e.appointmentElement.classList.add('!bg-unAvailable');
        }
        if (typeId === 2) {
          e.appointmentElement.classList.remove('!bg-meeting');
          e.appointmentElement.classList.add('!bg-meeting_COSMETIC');
        }
        if (typeId === 0) {
          e.appointmentElement.classList.remove('!bg-meeting');
          e.appointmentElement.classList.add('!bg-assigned');
        }
        if (typeId === 1) {
          e.appointmentElement.classList.remove('!bg-meeting');
          e.appointmentElement.classList.add('!bg-assigned', '!border', '!border-red-600');
        }
        break;
      case 10:
        e.appointmentElement.classList.add('!bg-completed', '!text-black');
        if (typeId === 5) {
          e.appointmentElement.classList.remove('!bg-completed');
          e.appointmentElement.classList.add('!bg-meeting_COSMETIC');
        }
        if (typeId === 7) {
          e.appointmentElement.classList.remove('!bg-completed');
          e.appointmentElement.classList.add('!bg-sickAndHoliday');
        }
        0;
        break;
      case 9:
        e.appointmentElement.classList.add('!bg-partComplelte', '!text-black');
        break;
      default:
        e.appointmentElement.classList.add('!bg-purple-500', '!text-white');
    }

    // Add a badge for notes
    if (noteCount != null && noteCount > 0) {
      let badge = e.appointmentElement.querySelector('.badge-note-count');
      if (!badge) {
        badge = document.createElement('div');
        badge.classList.add(
          'badge-note-count',
          'absolute',
          'top-1',
          'right-1',
          'w-5',
          'h-5',
          'flex',
          'items-center',
          'justify-center',
          'rounded-full',
          'bg-red-500',
          'text-white',
          'text-xs',
          'font-bold',
        );
        e.appointmentElement.appendChild(badge);
      }
      badge.textContent = noteCount.toString();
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
      this.onTaskSelected.emit(taskIndex);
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

  isDinner(date: Date): boolean {
    const hour = date.getHours();
    return hour >= 18 && hour < 22;
  }

  onTaskDragStart(e: DxDraggableTypes.DragStartEvent) {
    e.itemData = e.fromData;
  }

  onTaskDragEnd(e: DxDraggableTypes.DragEndEvent) {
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

  onCurrentViewChange($event: any) {
    this.currentView = $event;
    this.onCurrentDateChange(this.currentDate);
  }

  //------------------------------ Context Appointment Menu ------------------------------
  disabled = true;
  groups: string[];
  contextMenuItems = [];
  selectedCallref: number;
  crossScrollingEnabled = false;
  isPopupAuditLogVisible = false;
  isPopopNotesVisible = false;
  target: string = appointmentClassName;
  onAppointmentContextMenu({ appointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    this.disabled = false;
    this.target = appointmentClassName;
    const scheduler = this.scheduler.instance;
    const appointmentElement = this.appointmentsData.find((x) => x.id === appointmentData.id);
    const isUnavailable = appointmentElement.typeId === 10 && appointmentElement.status === 6;
    const isSickAndHoliday = appointmentElement.typeId === 7 && appointmentElement.status === 10;

    if (isUnavailable)
      this.contextMenuItems = [
        {
          text: 'Delete',
          icon: 'dx-icon-trash',
          onItemClick: () => this.deleteAppointment(appointmentData),
        },
      ];
    else if (isSickAndHoliday) this.contextMenuItems = [];
    else
      this.contextMenuItems = [
        {
          text: 'Edit',
          icon: 'dx-icon-edit',
          onItemClick: () => this.updateAppointment(appointmentElement),
        },
        {
          text: 'Preview',
          icon: 'dx-icon-find',
          onItemClick: () => scheduler.showAppointmentPopup(appointmentData),
        },
        {
          text: 'View Audit Log',
          icon: 'dx-icon-folder',
          onItemClick: () => {
            this.isPopupAuditLogVisible = true;
            this.selectedCallref = appointmentElement.callref;
          },
        },
        {
          text: 'Delete',
          icon: 'dx-icon-trash',
          onItemClick: () => this.deleteAppointment(appointmentData),
        },
        {
          text: appointmentElement.note_count > 0 ? 'Edit/Add Notes' : 'Add Notes',
          icon: appointmentElement.note_count > 0 ? 'dx-icon-edit' : 'dx-icon-add',
          onItemClick: () => {
            this.isPopopNotesVisible = true;
            this.selectedCallref = appointmentElement.callref;
          },
        },
      ];
  }

  showPopupForAddNewTask() {
    this.popupForAddVisible = true;
  }

  handleTaskCreated() {
    this.onCurrentDateChange(this.startDate);
  }

  isPopupUpdateVisible = false;
  isPopupEditMeetingVisible = false;
  appointmentSelectedToUpdate = new appointmentUpdateModel();

  updateAppointment(appointmentData: Appointment): void {
    this.appointmentSelectedToUpdate = this.mapAppointmentDataToModel(appointmentData);
    if (appointmentData.typeId === 5) this.isPopupEditMeetingVisible = true;
    else this.isPopupUpdateVisible = true;
  }

  private mapAppointmentDataToModel(appointmentData: Appointment): appointmentUpdateModel {
    return {
      otherPrice: 0,
      fitToCancellation: false,
      typeId: appointmentData.typeId,
      date: appointmentData.startDate,
      callRef: appointmentData.callref,
      site: appointmentData.sitetext.trim(),
      jobNotes: appointmentData.description.trim(),
      percentageOfDay: appointmentData.duration,
      otherJobs: appointmentData.notes.trim(),
      requestBy: appointmentData.requestedBy.trim(),
      noOfStaff: appointmentData.ownerId?.length || 0,
      startDate: appointmentData.startDate,
      endDate: appointmentData.endDate,
    } as appointmentUpdateModel;
  }

  deleteAppointment(appointmentData: any) {
    this.schedulerCommandService
      .deleteCalloff(appointmentData.id)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.scheduler.instance.deleteAppointment(appointmentData);
          console.log('Appointment deleted successfully');
        },
        error: (error) => {
          this.notify.error('Failed to delete appointment:', 'Error');
          console.error('Failed to delete appointment:', error);
        },
      });
  }

  //------------------------------ Context Cell Menu ------------------------------
  onCellContextMenu({ cellData }: DxSchedulerTypes.CellContextMenuEvent): void {
    const scheduler = this.scheduler.instance;
    this.target = cellClassName;
    this.disabled = false;

    this.contextMenuItems = [
      {
        text: 'Schedule Call Off',
        onItemClick: () => this.showPopupForAddNewTask(),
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
    this.popupData = { startDate, type: 'In Office' };
    this.isPopupInOfficeVisible = true;
  }

  openUnavailableDialog(startDate: Date): void {
    this.popupData = { startDate, type: 'Unavailable' };
    this.isPopupInOfficeVisible = true;
  }

  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }

  ngOnDestroy(): void {
    this.scheduler.instance.dispose();
  }
}
