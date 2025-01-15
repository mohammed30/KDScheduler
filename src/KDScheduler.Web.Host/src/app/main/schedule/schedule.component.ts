import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Injector,
  NgZone,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { schedulerQueryService } from './services/scheduler-query.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerComponent, DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { AccordionDataUpdate, Task, tasksModel } from './models/tasks-model';
import { DateTime } from 'luxon';
import { finalize, forkJoin, switchMap, take, tap } from 'rxjs';
import { customerListModel, Resource } from './models/applicator-model';
import { accordionModel } from './models/accordion-model';
import { schedulerCommandService } from './services/scheduler-command.service';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { Appointment, CalloffModel } from './models/calloff-model';
import { PopupInOffecDataModel } from './models/popup-inOffec-data-model';
import { moreDetailCallOffPopupParamters } from './models/callOff-models-for-detail';
import { CallOffType } from './Enums/call-off-type';
import { CallOffStatus } from './Enums/call-off-status';
import { StatusClasses } from './Enums/status-classes';
import { AppointmentCondition } from './Enums/appointment-condition';
import { VCalloffService } from './models/vcall-off-service-model';
import { CompleteParams, SelectedServiceDto } from './models/selected-service-dto';
import { ContextMenuItemKey, ContextMenuItemsConfig } from './Enums/ContextMenuItemKey';
import { MessagesTypes } from './Enums/dev-extreeme-meesages';

const defaultDate = '2021-11-15T00:00:00.000Z';
const cellClassName = '.dx-scheduler-date-table-cell';
const appointmentClassName = '.dx-scheduler-appointment';

@Component({
  templateUrl: './schedule.component.html',
  styleUrls: ['./schedule.component.css'],
  animations: [appModuleAnimation()],
})
export class ScheduleComponent extends AppComponentBase implements OnDestroy {
  @Output() onTaskSelected = new EventEmitter<number>();
  @ViewChild(DxSchedulerComponent, { static: false }) scheduler!: DxSchedulerComponent;

  // Constants
  readonly draggingGroupName = 'tasksGroup';
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
  schedulerViews = [
    {
      name: 'Week View',
      type: 'timelineWeek',
      startDayHour: 8,
      endDayHour: 18,
      cellDuration: 600,
      intervalCount: 1,
      firstDayOfWeek: 1,
      groupOrientation: 'vertical',
    },
    {
      name: 'Day View',
      type: 'timelineDay',
      startDayHour: 8,
      endDayHour: 18,
      cellDuration: 60,
      intervalCount: 1,
      firstDayOfWeek: 1,
      groupOrientation: 'vertical',
    },
    {
      name: 'Month View',
      type: 'timelineMonth',
      startDayHour: 8,
      endDayHour: 18,
      cellDuration: 60,
      intervalCount: 1,
      firstDayOfWeek: 1,
      groupOrientation: 'vertical',
    },
  ];

  // Popup Confirmation Complete Configurations
  completionDate: Date;
  isPartComplete = false;
  showPartComplete = false;
  isPopupForConfirmCompelteVisiable = false;
  selectedAppointmentForUpdateStatus: Appointment;

  // State Variables
  isFullScreen = false;
  isPopForEditSnag = false;
  popupForAddVisible = false;
  isPopopNotesVisible = false;
  isAppointmentFeched = false;
  isPopupAuditLogVisible = false;
  isPopupInOfficeVisible = false;
  isPopupEditCallOffVisible = false;
  isPopupEditMeetingVisible = false;
  isPopupDetailforSelectedTaskVisible = false;
  popupCompletionCallback: (completionDate: Date, isPartComplete: boolean) => void;

  // Data Variables
  endDate!: Date;
  startDate!: Date;
  groups: string[] = [];
  selectedCallref!: number;
  currentView = 'Week View';
  selectedTask!: CalloffModel;
  applicators: Resource[] = [];
  selectedApplicator!: Resource;
  contextMenuItems: any[] = [];
  outStandingTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  cancellTasks: tasksModel[] = [];
  currentTasks: tasksModel[] = [];
  popupData!: PopupInOffecDataModel;
  customerList!: customerListModel[];
  appointmentsData: Appointment[] = [];
  accordionData: accordionModel[] = [];
  currentDate: Date = new Date(defaultDate);
  outStandingTasksForPopup: tasksModel[] = [];
  highlightedCallOff: Appointment | null = null;
  selectedAppointmentToUpdate = new Appointment();
  selectedAppointemntToInsert = new Appointment();
  selectedAppointment: moreDetailCallOffPopupParamters = null;
  // Component's Configurations
  disabled = true;
  crossScrollingEnabled = false;
  target = appointmentClassName;

  constructor(
    injector: Injector,
    private ngZone: NgZone,
    private cdr: ChangeDetectorRef,
    private _schedulerQueryService: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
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

  getTaskIcon(task: Task): string {
    const currentTask = this.currentTasks.find((x) => x.id === task.id);
    if (!currentTask) return '../../../assets/icons/screwdriver-svgrepo-com.svg';
    const taskTypeId = currentTask?.typeId;
    switch (taskTypeId) {
      case CallOffType.Meeting || CallOffType.SiteVisit:
        return '../../../assets/icons/employee-svgrepo-com.svg';

      default:
        return '../../../assets/icons/screwdriver-svgrepo-com.svg';
    }
  }

  onRefreshEvent() {
    this.onCurrentDateChange(this.currentDate);
    this.getTasks();
    this.getApplicators();
  }

  onNotePopupClose(reloadAppointments: boolean) {
    this.isPopopNotesVisible = false;
    if (reloadAppointments) this.onRefreshEvent();
  }

  getTasks() {
    forkJoin({
      outstandingTasks: this._schedulerQueryService.getOutstandingCallOffs().pipe(take(1)),
      cancellationTasks: this._schedulerQueryService.getCancellationCallOffs().pipe(take(1)),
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
    this._schedulerQueryService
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
    return this._schedulerQueryService.getTasksByDateRange(startDate, endDate).pipe(
      tap((tasks) => {
        this.appointmentsData = [...tasks];
        if (callRef > 0) {
          const task = tasks.find((task) => task.callref === +callRef);
          if (task) {
            this.highlightedCallOff = task;
            this.updateSchedulerWithHighlight();
          } else {
            this.notify.warn('CallOff not found', 'Warning');
            return;
          }
        }
      }),
      switchMap(() =>
        this._schedulerQueryService.getCustomersByDateRange(startDate, endDate).pipe(
          tap((customers) => {
            this.customerList = customers;
          }),
        ),
      ),
    );
  }

  onCallOffSearch(callRef: number): void {
    this.isAppointmentFeched = false;
    this._schedulerQueryService
      .getCallOffByReference(callRef)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isAppointmentFeched = true;
            this.cdr.detectChanges();
          });
        }),
        take(1),
      )
      .subscribe({
        next: (callOff) => {
          if (!callOff) {
            this._schedulerCommand.ShowMessage('CallOff not found', MessagesTypes.warning);
            return;
          }
          this.onCurrentDateChange(new Date(callOff.datescheduled), callRef);
        },
        error: (err) => console.error('Error fetching CallOff:', err),
      });
  }

  private updateSchedulerWithHighlight(): void {
    if (this.highlightedCallOff) {
      setTimeout(() => {
        const schedulerElement = document.getElementById('scheduler');
        if (!schedulerElement) {
          this.notify.error('Scheduler element not found.');
          return;
        }

        const appointmentElement = schedulerElement.querySelector(
          `.dx-scheduler-appointment[data-callref="${this.highlightedCallOff.callref}"]`,
        );

        if (appointmentElement) {
          const element = appointmentElement as HTMLElement;

          element.style.borderRadius = '4px';
          element.style.border = '4px solid red';
          element.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.3)';

          const scrollableContent = schedulerElement.querySelector('.dx-scrollable-content') as HTMLElement;
          if (scrollableContent) {
            const appointmentRect = element.getBoundingClientRect();
            const containerRect = scrollableContent.getBoundingClientRect();

            const scrollTop =
              scrollableContent.scrollTop +
              (appointmentRect.top - containerRect.top - containerRect.height / 2 + appointmentRect.height / 2);

            scrollableContent.scrollTo({
              top: scrollTop,
              behavior: 'smooth',
            });
          } else {
            this._schedulerCommand.ShowMessage('Scheduler scroll container not found.', MessagesTypes.error);
          }

          element.classList.add('highlight-focus');
          setTimeout(() => element.classList.remove('highlight-focus'), 2000);
        } else {
          this.notify.error('Appointment element not found for callref:', `${this.highlightedCallOff.callref}`);
        }
      }, 500);
    }
  }

  onAppointmentTooltipShowing(event: any): void {
    event.cancel = true;
    this.openPopupDetailforSelectedTask(event.appointments[0].appointmentData);
  }

  onTaskClick(task: any) {
    const taskData = this.findTaskDataById(task.id);

    if (taskData) {
      const appointment = this._schedulerCommand.mappTaskModelToAppointmentModel(taskData);
      this.openPopupDetailforSelectedTask(appointment);
    }
  }

  private findTaskDataById(taskId: number) {
    return this.outStandingTasksForPopup.find((x) => x.id === taskId) || this.cancellTasks.find((x) => x.id === taskId);
  }

  openPopupDetailforSelectedTask(data: Appointment): void {
    const conditions = this._schedulerQueryService.getAppointmentCondition(data.typeId, data.status);
    if (conditions) {
      const isInOffice = conditions === AppointmentCondition.IsInOffice;
      const isUnavailable = conditions === AppointmentCondition.IsUnavailable;
      const isSickAndHoliday = conditions === AppointmentCondition.IsSickAndHoliday;
      if (isUnavailable || isInOffice || isSickAndHoliday) return;
    }

    const color = this._schedulerQueryService.getStatusColor(data.status, data.typeId, data.index_staff_qty);
    this.selectedAppointment = { color: color, appointment: data };
    this.isPopupDetailforSelectedTaskVisible = true;
  }

  onAppointmentRendered(e: any): void {
    const appointment = e.targetedAppointmentData || e.appointmentData;
    if (!appointment) return;
    const { status, typeId, callref, note_count, index_staff_qty } = appointment;
    const condition = this._schedulerQueryService.getAppointmentCondition(typeId, status);

    if (callref) e.appointmentElement.setAttribute('data-callref', callref);

    e.appointmentElement.classList.remove(...Object.values(StatusClasses).flatMap((cls) => cls.split(' ')));
    const colorClasses = this._schedulerQueryService.getStatusColor(status, typeId, index_staff_qty);
    colorClasses.split(' ').forEach((cls) => e.appointmentElement.classList.add(cls));

    if (note_count != null && note_count > 0 && condition === null) {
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
      badge.textContent = note_count.toString();
    }
  }

  onNewAppointmentAdded(newAppointment: Appointment) {
    this.appointmentsData.push(newAppointment);
  }

  onAppointmentAdd = (e: DxSchedulerTypes.AppointmentDraggingAddEvent): void => {
    const { startDate: slotStartDate, endDate: slotEndDate, ownerId } = e.itemData;
    const task = this.findTaskById(e.fromData.id);

    if (!task) {
      this._schedulerCommand.ShowMessage(
        'Cannot find this task in cancellation tasks or outstanding tasks.',
        MessagesTypes.error,
      );
      return;
    }

    let { startDateTime, endDateTime } = this.calculateTaskDates(task, slotStartDate);
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(slotStartDate, slotEndDate, ownerId);
    const taskDurationMinutes = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60);

    if (taskDurationMinutes > availableTimeInSlot) {
      this._schedulerCommand.ShowMessage(
        `Cannot add task: Task duration exceeds available time in the selected slot.`,
        MessagesTypes.error,
      );
      return;
    }
    if (availableTimeInSlot < 600) {
      startDateTime = new Date(slotStartDate);
      endDateTime = new Date(slotStartDate.getTime() + availableTimeInSlot * 60 * 1000);
    }

    this.addNewCallOff(task, startDateTime, endDateTime, ownerId);
  };

  private calculateTaskDates(task: tasksModel, slotStartDate: Date): { startDateTime: Date; endDateTime: Date } {
    const totalWorkingMinutes = 10 * 60;
    const workingStartTime = new Date(slotStartDate);
    workingStartTime.setHours(8, 0, 0, 0);

    const startDateTime = new Date(workingStartTime);
    const taskDurationMinutes = (task.duration / 100) * totalWorkingMinutes;
    const endDateTime = new Date(startDateTime.getTime() + taskDurationMinutes * 60 * 1000);

    return { startDateTime, endDateTime };
  }

  private calculateAvailableTimeInSlot(slotStart: Date, slotEnd: Date, ownerId: number): number {
    const appointmentsInSlot = this.appointmentsData.filter((appointment: Appointment) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      return appointment.ownerId[0] === ownerId && appointmentStart < slotEnd && appointmentEnd > slotStart;
    });

    const totalSlotMinutes = (slotEnd.getTime() - slotStart.getTime()) / (1000 * 60);
    let occupiedMinutes = 0;

    appointmentsInSlot.forEach((appointment: any) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      const effectiveStart = Math.max(appointmentStart.getTime(), slotStart.getTime());
      const effectiveEnd = Math.min(appointmentEnd.getTime(), slotEnd.getTime());

      occupiedMinutes += (effectiveEnd - effectiveStart) / (1000 * 60);
    });

    return totalSlotMinutes - occupiedMinutes;
  }

  private findTaskById(taskId: number): tasksModel | null {
    const taskIndex = this.currentTasks.findIndex((task) => task.id === taskId);
    if (taskIndex >= 0) return this.currentTasks[taskIndex];

    const cancellationTaskIndex = this.cancellTasks.findIndex((task) => task.id === taskId);
    return cancellationTaskIndex >= 0 ? this.cancellTasks[cancellationTaskIndex] : null;
  }

  private addNewCallOff(task: tasksModel, appointmentStartDate: any, appointmentEndDate: any, ownerId: number): void {
    const taskEndDate = this.parseDate(task.endDate);
    const taskStartDate = this.parseDate(task.dateScheduled);
    const appointmentEnd = this.parseDate(appointmentEndDate);
    const appointmentStart = this.parseDate(appointmentStartDate);

    if (this.isWeekend(appointmentStart) || this.isWeekend(appointmentEnd)) {
      this._schedulerCommand.ShowMessage(
        'Cannot add appointment: The selected slot includes a weekend.',
        MessagesTypes.error,
      );
      return;
    }

    if (this.doDatesMatch(taskStartDate, taskEndDate, appointmentStart, appointmentEnd)) {
      const confirmationMessage = `The target date ${
        taskStartDate ? taskStartDate.toLocaleString() : 'N/A'
      } does not match the date you are trying to schedule ${appointmentStart.toLocaleString()}. Continue?`;

      this.message.confirm(confirmationMessage, 'Dates do not match!!', (result) => {
        if (result) {
          task.staffId = ownerId;
          task.endDate = appointmentEnd.toISOString();
          task.dateScheduled = appointmentStart.toISOString();
          this.createAndAddCallOff(task);
        }
      });
    } else {
      task.staffId = ownerId;
      task.endDate = appointmentEnd.toISOString();
      task.dateScheduled = appointmentStart.toISOString();
      this.createAndAddCallOff(task);
    }
  }

  private createAndAddCallOff(task: tasksModel): void {
    const model = this._schedulerCommand.mapTaskModelToCallOffDto(task);

    this._schedulerCommand
      .createNewCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this._schedulerCommand.ShowMessage(`CallOff ${res.callref} assigned successfully`, MessagesTypes.success);
          const appointment = this._schedulerCommand.mapAppointmentToCalloff(res);
          this.onNewAppointmentAdded(appointment);
          const index = this.currentTasks.indexOf(task);
          if (index >= 0) this.currentTasks.splice(index, 1);
          else {
            const index = this.cancellTasks.indexOf(task);
            if (index >= 0) this.cancellTasks.splice(index, 1);
          }
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  private parseDate(date: any): Date | null {
    if (!date || new Date(date).getFullYear() === 1900) {
      return null;
    }
    return new Date(date);
  }

  private doDatesMatch(
    taskStart: Date | null,
    taskEnd: Date | null,
    appointmentStart: Date | null,
    appointmentEnd: Date | null,
  ): boolean {
    if (!appointmentStart || !appointmentEnd || !taskStart || !taskEnd) {
      return false;
    }
    return appointmentStart.getTime() === taskStart.getTime() && appointmentEnd.getTime() === taskEnd.getTime();
  }

  isWeekend(date: Date | null): boolean {
    return date ? date.getDay() === 0 || date.getDay() === 6 : false;
  }

  isDinner(date: Date): boolean {
    const hour = date.getHours();
    return hour >= 18 && hour < 22;
  }

  onAppointmentDragEnd(e: any) {
    const updatedAppointment = e.itemData as Appointment;

    // Calculate the duration in minutes
    const startDate = new Date(updatedAppointment.startDate);
    const endDate = new Date(updatedAppointment.endDate);
    const duration = (endDate.getTime() - startDate.getTime()) / (1000 * 60);

    // Format the start time in 'HH:mm' format
    const startHours = startDate.getUTCHours().toString().padStart(2, '0');
    const startMinutes = startDate.getUTCMinutes().toString().padStart(2, '0');
    const startTime = `${startHours}:${startMinutes}`;

    // Populate the DTO
    // const updateCallOffDto = new CalloffDto();
    // updateCallOffDto.duration = duration;
    // updateCallOffDto.start_time = +startTime;
    // updateCallOffDto.id = updatedAppointment.id;
    // updateCallOffDto.endDate = updatedAppointment.endDate;
    // updateCallOffDto.callref = updatedAppointment.callref;
    // updateCallOffDto.startDate = updatedAppointment.startDate;

    // this.schedulerCommandService.updateCallOffSchedule(updateCallOffDto).subscribe({
    //   next: (response) => {
    //     this.notify.success('Appointment updated successfully', 'Success');
    //     console.log('Appointment updated successfully', response);
    //   },
    //   error: (error) => {
    //     console.error('Error updating appointment:', error);
    //     this.notify.error('Failed to update appointment:', 'Error');
    //   },
    // });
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

  onAppointmentContextMenu({ appointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    this.disabled = false;
    this.target = appointmentClassName;
    const scheduler = this.scheduler.instance;
    const element = this.appointmentsData.find((x) => x.id === appointmentData.id);
    const conditions = this._schedulerQueryService.getAppointmentCondition(element.typeId, element.status);

    if (conditions) this.contextMenuItems = this.getConditionBasedMenu(element);
    else {
      this.contextMenuItems = this.getDefaultMenuItems(element, scheduler, appointmentData);
      this.addStatusSpecificItems(element);
    }
  }

  private getConditionBasedMenu(element: Appointment): any[] {
    const isInOffice = element.typeId === CallOffType.InOffice;
    const isUnavailable = element.typeId === CallOffType.UnAvailable;
    const isSickAndHoliday = element.typeId === CallOffType.SickAndHoliday;

    if (isInOffice || isUnavailable)
      return [
        {
          ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
          onItemClick: () => this.deleteAppointment(element),
        },
      ];
    else if (isSickAndHoliday) return [];

    return [];
  }

  private getDefaultMenuItems(element: Appointment, scheduler: any, appointmentData: any): any[] {
    const notesText = element.note_count > 0 ? 'Edit/Add Notes' : 'Add Notes';
    ContextMenuItemsConfig[ContextMenuItemKey.AddOrEditNotes] = {
      text: notesText,
      icon: element.note_count > 0 ? 'dx-icon-edit' : 'dx-icon-add',
    };

    const deleteSubMenu = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.DeleteSingle],
        onItemClick: () => this.deleteAppointment(element, false, true),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.DeleteGroup],
        onItemClick: () => this.deleteAppointment(element, false, false),
      },
    ];

    const removeSubMenu = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveSingle],
        onItemClick: () => this.deleteAppointment(element, true, true),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveGroup],
        onItemClick: () => this.deleteAppointment(element, true, false),
      },
    ];

    const deleteMenuItem =
      element.index_staff_qty > 1
        ? {
            ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
            items: deleteSubMenu,
          }
        : {
            ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
            onItemClick: () => this.deleteAppointment(element),
          };

    const removeMenuItem =
      element.index_staff_qty > 1
        ? {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            items: removeSubMenu,
          }
        : {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            onItemClick: () => this.deleteAppointment(element, true),
          };

    return [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Edit],
        onItemClick: () => this.updateAppointment(element),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Preview],
        onItemClick: () => scheduler.showAppointmentPopup(appointmentData),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.ViewAuditLog],
        onItemClick: () => {
          this.isPopupAuditLogVisible = true;
          this.selectedCallref = element.callref;
        },
      },
      deleteMenuItem,
      removeMenuItem,
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.AddOrEditNotes],
        onItemClick: () => {
          this.isPopopNotesVisible = true;
          this.selectedCallref = element.callref;
        },
      },
    ];
  }

  private addStatusSpecificItems(element: Appointment): void {
    const statusSpecificItems: any[] = [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Complete],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Completed),
      },
    ];

    if (element.status === CallOffStatus.Assigned) {
      statusSpecificItems.push({
        ...ContextMenuItemsConfig[ContextMenuItemKey.Confirm],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Confirmed),
      });
    } else if (element.status === CallOffStatus.Confirmed) {
      statusSpecificItems.push({
        ...ContextMenuItemsConfig[ContextMenuItemKey.Unconfirm],
        onItemClick: () => this.updateStatus(element, CallOffStatus.Assigned),
      });
    }

    if (element.status === CallOffStatus.Completed) {
      const completeIndex = statusSpecificItems.findIndex(
        (item) => item.text === ContextMenuItemsConfig[ContextMenuItemKey.Complete].text,
      );
      if (completeIndex >= 0) statusSpecificItems.splice(completeIndex, 1);
    }

    const editIndex = this.contextMenuItems.findIndex(
      (item) => item.text === ContextMenuItemsConfig[ContextMenuItemKey.Edit].text,
    );
    if (editIndex >= 0) this.contextMenuItems.splice(editIndex + 1, 0, ...statusSpecificItems);
    else this.contextMenuItems.push(...statusSpecificItems);
  }

  private updateStatus(element: Appointment, newStatus: CallOffStatus): void {
    if (newStatus === CallOffStatus.Completed) this.showCompletionPopup(element);
    else {
      const params: CompleteParams = {
        newStatus,
        dateComplete: null,
        selectedServices: [],
        callRef: element.callref,
      };

      this.executeUpdateStatus(params);
    }
  }

  private showCompletionPopup(element: Appointment): void {
    this.selectedCallref = element.callref;
    this.selectedAppointmentForUpdateStatus = element;
    this.showPartComplete = ![
      CallOffType.Snag,
      CallOffType.Extra,
      CallOffType.Meeting,
      CallOffType.InOffice,
      CallOffType.SnagExtra,
      CallOffType.UnAvailable,
    ].includes(element.typeId);

    this.isPopupForConfirmCompelteVisiable = true;
  }

  handleConfirmation(event: { completionDate: Date; isPartComplete: boolean; selectedServices: VCalloffService[] }) {
    const newStatus = CallOffStatus.Completed;

    if (event.selectedServices.length > 0) {
      this.message.confirm(
        'There are partially completed services. Complete call-off and create a separate snag call-off?',
        'Create Snag Calloff?',
        (result) => {
          if (result) {
            const selectedServices: SelectedServiceDto[] = event.selectedServices.map((service: VCalloffService) => ({
              id: service.id,
              qty: service.qty,
              doneQty: service.done,
              status: service.status,
            }));

            const params: CompleteParams = {
              newStatus,
              selectedServices,
              dateComplete: event.completionDate.toISOString(),
              callRef: this.selectedAppointmentForUpdateStatus.callref,
            };

            this.executeUpdateStatus(params);
          }
        },
      );
    } else {
      const params: CompleteParams = {
        newStatus,
        selectedServices: [],
        dateComplete: event.completionDate.toISOString(),
        callRef: this.selectedAppointmentForUpdateStatus.callref,
      };

      this.executeUpdateStatus(params);
    }
  }

  private executeUpdateStatus(params: CompleteParams): void {
    this.isAppointmentFeched = false;

    this._schedulerCommand
      .UpdateCallOffStatus(params)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFeched = true)),
      )
      .subscribe({
        next: () => {
          const index = this.appointmentsData.findIndex((x) => x.callref === params.callRef);
          const element = this.appointmentsData.find((x) => x.callref === params.callRef);

          if (index !== -1 && element) {
            element.status = params.newStatus;
            this.appointmentsData[index] = element;
            if (
              params.newStatus === CallOffStatus.Completed &&
              this.selectedAppointmentForUpdateStatus.typeId === CallOffType.CallOff
            ) {
              this.getTasks();
              this.updateAppointment(element);
            }
            this.scheduler.instance.updateAppointment(element, element);
            this._schedulerCommand.ShowMessage(
              `Status updated for call off ${params.callRef} successfully`,
              MessagesTypes.success,
            );
          }
        },
        error: (error) => {
          this.notify.error('Failed to update status.', 'Error');
          console.error('Failed to update status:', error);
        },
      });
  }

  handleTaskCreated(event: { task: tasksModel; cancel: boolean }) {
    this.popupForAddVisible = false;
    if (event.cancel) return;
    const slotStartDate = this.selectedAppointemntToInsert.startDate;
    const slotEndDate = this.selectedAppointemntToInsert.endDate;
    const ownerId = this.selectedAppointemntToInsert.ownerId[0];
    let { startDateTime, endDateTime } = this.calculateTaskDates(event.task, slotStartDate);
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(slotStartDate, slotEndDate, ownerId);
    const taskDurationMinutes = (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60);

    if (taskDurationMinutes > availableTimeInSlot) {
      this._schedulerCommand.ShowMessage(
        `Cannot add task: Task duration exceeds available time in the selected slot.`,
        MessagesTypes.error,
      );
      return;
    }
    if (availableTimeInSlot < 600) {
      startDateTime = new Date(slotStartDate);
      endDateTime = new Date(slotStartDate.getTime() + availableTimeInSlot * 60 * 1000);
    }

    this.addNewCallOff(event.task, startDateTime, endDateTime, ownerId);
  }

  private updateAppointment(appointmentData: Appointment): void {
    this.selectedAppointmentToUpdate = appointmentData;

    switch (appointmentData.typeId) {
      case CallOffType.Meeting:
        this.isPopupEditMeetingVisible = true;
        break;

      case CallOffType.Snag:
      case CallOffType.SnagExtra:
      case CallOffType.Extra:
        this.isPopForEditSnag = true;
        break;

      default:
        this.isPopupEditCallOffVisible = true;
        break;
    }
  }

  onCloseEditCallOffPopup(event: { updatedData: Appointment; cancel: boolean }): void {
    if (this.isPopForEditSnag) this.isPopForEditSnag = false;
    if (this.isPopupEditCallOffVisible) this.isPopupEditCallOffVisible = false;
    if (this.isPopupEditMeetingVisible) this.isPopupEditMeetingVisible = false;
    if (event.cancel) return;
    const existingAppointment = this.appointmentsData.find((x) => x.callref === event.updatedData.callref);

    if (existingAppointment) {
      this.scheduler.instance.updateAppointment(existingAppointment, event.updatedData);
    } else {
      console.warn(`Appointment with callRef ${event.updatedData.callref} not found.`);
    }
  }

  private deleteAppointment(appointmentData: Appointment, isRemove = false, isSingle = true): void {
    this.message.confirm(
      `Are you sure you want to ${isRemove ? 'Remove' : 'Delete'} this '${appointmentData.text}' appointment?`,
      `${isRemove ? 'Remove' : 'Delete'} Appointment`,
      (result) => {
        if (result) {
          this.isAppointmentFeched = false;
          this._schedulerCommand
            .deleteCalloff(appointmentData.id, appointmentData.callref, isRemove, isSingle)
            .pipe(
              take(1),
              finalize(() => (this.isAppointmentFeched = true)),
            )
            .subscribe({
              next: () => {
                this._schedulerCommand.ShowMessage(
                  `Appointment ${isRemove ? 'Remove' : 'Delete'} ${appointmentData.callref} successfully`,
                  MessagesTypes.success,
                );

                this.scheduler.instance.deleteAppointment(appointmentData);
                this.getTasks();
              },
              error: (error) => {
                this._schedulerCommand.ShowMessage(
                  `Failed to ${isRemove ? 'Remove' : 'Delete'} appointment:`,
                  MessagesTypes.error,
                );
                console.error('Failed to delete appointment:', error);
              },
            });
        }
      },
    );
  }

  //------------------------------ Context Cell Menu ------------------------------
  onCellContextMenu({ cellData }: DxSchedulerTypes.CellContextMenuEvent): void {
    this.disabled = false;
    this.target = cellClassName;
    const applicatorId = +cellData.groups.ownerId;
    this.selectedApplicator = this.applicators.find((x) => x.id === Number(applicatorId));
    this.selectedAppointemntToInsert = new Appointment();
    this.selectedAppointemntToInsert.startDate = cellData.startDate;
    this.selectedAppointemntToInsert.endDate = cellData.endDate;
    this.selectedAppointemntToInsert.ownerId = [applicatorId];

    this.contextMenuItems = [
      {
        text: 'Schedule Call Off',
        onItemClick: () => (this.popupForAddVisible = true),
      },
      {
        text: 'Schedule In Office',
        onItemClick: () => this.openInOfficeDialog(cellData.startDate, [cellData.groups.ownerId]),
      },
      {
        text: 'Schedule Unavailable',
        onItemClick: () => this.openUnavailableDialog(cellData.startDate, [cellData.groups.ownerId]),
      },
      {
        text: 'Go to Today',
        onItemClick: () => {
          this.currentDate = new Date();
        },
      },
    ];
  }

  private openInOfficeDialog(startDate: Date, ownerId: number[]): void {
    this.popupData = { startDate, type: 'In Office', ownerId: ownerId, typeId: 6, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  private openUnavailableDialog(startDate: Date, ownerId: number[]): void {
    this.popupData = { startDate, type: 'Unavailable', ownerId: ownerId, typeId: 10, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  //-------------------------------------------------------------------------------------
  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }

  ngOnDestroy(): void {
    this.scheduler.instance.dispose();
    this.applicators = [];
    this.outStandingTasks = [];
    this.cancellationTasks = [];
    this.currentTasks = [];
    this.cancellTasks = [];
    this.customerList = [];
    this.popupData = null;
    this.appointmentsData = [];
    this.accordionData = [];
    this.isPopupInOfficeVisible = false;
    this.outStandingTasksForPopup = [];
    this.highlightedCallOff = null;
    this.currentDate = new Date('2021-02-08T00:00:00.000Z');
    this.isPopupDetailforSelectedTaskVisible = false;
    this.selectedAppointment = null;
    this.isPopupEditCallOffVisible = false;
    this.isPopupEditMeetingVisible = false;
    this.selectedAppointmentToUpdate = new Appointment();
  }
}
