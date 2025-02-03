import {
  AfterViewInit,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Injector,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { schedulerQueryService } from './services/scheduler-query.service';
import { DxDraggableTypes } from 'devextreme-angular/ui/draggable';
import { DxSchedulerComponent, DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { tasksModel } from './models/tasks-model';
import { DateTime } from 'luxon';
import { finalize, take } from 'rxjs';
import { Resource } from './models/applicator-model';
import { schedulerCommandService } from './services/scheduler-command.service';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { Appointment, CalloffModel } from './models/calloff-model';
import { PopupInOffecDataModel } from './models/popup-inOffec-data-model';
import { moreDetailCallOffPopupParamters } from './models/callOff-models-for-detail';
import { CallOffType } from './Enums/call-off-type';
import { CallOffStatus } from './Enums/call-off-status';
import { StatusClassesWithGradient } from './Enums/status-classes';
import { AppointmentCondition } from './Enums/appointment-condition';
import { VCalloffService } from './models/vcall-off-service-model';
import { CompleteParams, SelectedServiceDto } from './models/selected-service-dto';
import { ContextMenuItemKey, ContextMenuItemsConfig } from './Enums/ContextMenuItemKey';
import { SchedulerUtilitiesService } from './services/scheduler-utilities.service';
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

  // Popup Confirmation Complete Configurations
  completionDate: Date;
  isPartComplete = false;
  showPartComplete = false;
  isPopupForConfirmCompelteVisiable = false;
  selectedAppointmentForUpdateStatus: Appointment;

  // State Variables
  isPopForEditSnag = false;
  popupForAddVisible = false;
  isPopopNotesVisible = false;
  isPopupAuditLogVisible = false;
  isPopupInOfficeVisible = false;
  isPopupEditCallOffVisible = false;
  isPopupEditMeetingVisible = false;
  isPopupDetailforSelectedTaskVisible = false;
  popupCompletionCallback: (completionDate: Date, isPartComplete: boolean) => void;

  // Data Variables
  groups: string[] = [];
  selectedCallref!: number;
  selectedTask!: CalloffModel;
  selectedApplicator!: Resource;
  contextMenuItems: any[] = [];
  popupInOfficData!: PopupInOffecDataModel;
  selectedAppointmentToUpdate = new Appointment();
  selectedAppointemntToInsert = new Appointment();
  selectedAppointment: moreDetailCallOffPopupParamters = null;
  // Component's Configurations
  disabled = true;
  isFullScreenMode = false;
  crossScrollingEnabled = false;
  target = appointmentClassName;

  constructor(
    injector: Injector,
    public cdr: ChangeDetectorRef,
    private _schedulerCommand: schedulerCommandService,
    private _schedulerQueryService: schedulerQueryService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    super(injector);
    this.fullScreenMode();

    _schedulerUtilities.onRefreshEvent(cdr, this.scheduler);
    this.onAppointmentDragStart = this.onAppointmentDragStart.bind(this);
    this.onAppointmentDragMove = this.onAppointmentDragMove.bind(this);
    this.onAppointmentDragEnd = this.onAppointmentDragEnd.bind(this);
  }

  private fullScreenMode() {
    this._schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      if (this.isFullScreenMode !== isFullScreen) {
        this.isFullScreenMode = isFullScreen;

        if (this.scheduler && this.scheduler.instance) {
          this.scheduler.instance.repaint();
        }
      }
    });
  }

  onNotePopupClose(event: { isCancel: boolean; isAddNote: boolean; isRemoveNote: boolean }): void {
    this.isPopopNotesVisible = false;
    if (event.isCancel && !event.isAddNote && !event.isRemoveNote) return;
    this._schedulerUtilities.isAppointmentFeched = false;
    const callOffs = this._schedulerUtilities.appointmentsData.filter((x) => x.callref === this.selectedCallref);
    callOffs.forEach((calloff) => {
      const targetCallOff = this._schedulerUtilities.appointmentsData.find((x) => x.id == calloff.id);
      if (event.isAddNote) calloff.note_count++;
      if (event.isRemoveNote) calloff.note_count--;
      this.scheduler.instance.updateAppointment(targetCallOff, calloff);
      this._schedulerUtilities.focusOnCallOff(this.selectedCallref);
    });

    this._schedulerUtilities.isAppointmentFeched = true;
  }

  //---------------------------------------------------------------------------------------------------

  onAppointmentDragStart = (e: DxSchedulerTypes.AppointmentDraggingStartEvent) => {
    const { callref, typeId, status, startDate, endDate } = e.itemData;
    const conditions = this._schedulerQueryService.getAppointmentCondition(typeId, status);
    if (
      conditions &&
      [
        AppointmentCondition.IsInOffice,
        AppointmentCondition.IsUnavailable,
        AppointmentCondition.IsSickAndHoliday,
      ].includes(conditions)
    ) {
      e.cancel = true;
      return;
    }
    this._schedulerUtilities.showDragTooltip(e.event as MouseEvent, startDate, endDate);

    // redlines
    this._schedulerUtilities.appointmentElements = Array.from(
      document.querySelectorAll(`[data-callref="${callref}"]`),
    ) as HTMLElement[];
    if (this._schedulerUtilities.appointmentElements.length <= 1) return;
    this._schedulerUtilities.updateLines(e.itemElement[0] as HTMLElement);
  };

  onAppointmentDragMove = (e: any) => {
    const { itemData, event } = e;
    const { offset } = event;

    if (itemData && offset) {
      const { startDate, duration } = itemData;

      const cellWidth = this._schedulerUtilities.getCellWidth(this.scheduler);
      const minutesPerPixel = this._schedulerUtilities.cellDuration / cellWidth;
      const offsetMinutes = offset.x * minutesPerPixel;
      const snappedOffsetMinutes = Math.round(offsetMinutes / 10) * 10;

      const updatedStartDate = this._schedulerUtilities.calculateUpdatedDate(startDate, snappedOffsetMinutes);
      const appointmentDuration = this._schedulerUtilities.cellDuration * (duration / 100.0);
      const updatedEndDate = this._schedulerUtilities.calculateUpdatedDate(updatedStartDate, appointmentDuration);

      this._schedulerUtilities.updateDragTooltip(e.event as MouseEvent, updatedStartDate, updatedEndDate);
    }
  };

  onAppointmentDragEnd = (e: any) => {
    this._schedulerUtilities.isAppointmentFeched = false;
    this._schedulerUtilities.clearLines();
    this._schedulerUtilities.hideDragTooltip();
    this._schedulerUtilities.appointmentElements = [];

    const { itemData, toItemData } = e;

    if (this._schedulerUtilities.lastStartDate && this._schedulerUtilities.lastEndDate) {
      const newStartDate = this._schedulerUtilities.lastStartDate;
      const newEndDate = this._schedulerUtilities.lastEndDate;
      const newOwnerId = toItemData ? toItemData.ownerId : itemData.ownerId;

      if (this._schedulerUtilities.checkForOverlap(newStartDate, newEndDate, newOwnerId, itemData.id)) {
        this._schedulerUtilities.showErrorMessage('This time slot is already occupied. Please choose another slot.');
        e.cancel = true;
        return;
      }
      itemData.startDate = newStartDate;
      itemData.endDate = newEndDate;
      if (toItemData) itemData.ownerId = [newOwnerId];

      this.saveUpdatedAppointment(itemData, e);
    }
  };

  saveUpdatedAppointment(appointment: Appointment, e: any) {
    const hoursDifference = appointment.startDate.getHours() - 8;
    const minutesDifference = appointment.startDate.getMinutes();
    appointment.start_time = hoursDifference * 6 + Math.floor(minutesDifference / 10);

    const model = this._schedulerUtilities.mapAppointmentModelToCallOffDtoModel(appointment);

    const originalAppointment = { ...appointment };

    const index = this._schedulerUtilities.appointmentsData.findIndex(
      (a: Appointment) => a.id === appointment.id && a.isGhost == appointment.isGhost,
    );

    if (index !== -1) {
      this._schedulerUtilities.appointmentsData[index] = { ...appointment };
      this._schedulerUtilities.lastStartDate = null;
      this._schedulerUtilities.lastEndDate = null;
    }

    this._schedulerCommand
      .UpdateCallOffStartTimeAndStaff(model)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
      )
      .subscribe({
        error: (err) => {
          console.error(err.message);
          if (index !== -1) this._schedulerUtilities.appointmentsData[index] = { ...originalAppointment };
          e.cancel = true;
        },
      });
  }

  onScedulerClick(e: any) {
    console.log(e);

    e.cancel = true;
    return;
  }

  //----------------------------------------------------------------------------------------------------
  onAppointmentTooltipShowing(event: DxSchedulerTypes.AppointmentTooltipShowingEvent): void {
    event.cancel = true;
    const appointment = event.appointments[0].appointmentData as Appointment;
    this.openPopupDetailforSelectedTask(appointment);
  }

  onTaskClick(task: tasksModel) {
    const taskData = this._schedulerUtilities.findTaskDataById(task.id);

    if (taskData) {
      const appointment = this._schedulerUtilities.mappTaskModelToAppointmentModel(taskData);
      this.openPopupDetailforSelectedTask(appointment);
    }
  }

  openPopupDetailforSelectedTask(data: Appointment): void {
    const conditions = this._schedulerQueryService.getAppointmentCondition(data.typeId, data.status);
    const { status, typeId, index_staff_qty, isGhost } = data;

    if (conditions) {
      const isInOffice = conditions === AppointmentCondition.IsInOffice;
      const isUnavailable = conditions === AppointmentCondition.IsUnavailable;
      const isSickAndHoliday = conditions === AppointmentCondition.IsSickAndHoliday;
      if (isUnavailable || isInOffice || isSickAndHoliday) return;
    }

    const color = this._schedulerUtilities.getStatusColor(status, typeId, index_staff_qty, isGhost, true);
    this.selectedAppointment = { color: color, appointment: data };
    this.isPopupDetailforSelectedTaskVisible = true;
  }

  onAppointmentRendered(e: DxSchedulerTypes.AppointmentRenderedEvent): void {
    const appointment = e.targetedAppointmentData || e.appointmentData;
    if (!appointment) return;
    const { status, typeId, callref, note_count, index_staff_qty, isGhost } = appointment;
    const condition = this._schedulerQueryService.getAppointmentCondition(typeId, status);
    if (callref && !isGhost) e.appointmentElement.setAttribute('data-callref', callref);
    e.appointmentElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
    const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId, index_staff_qty, isGhost, true);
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

  handleTaskCreated(event: { task: tasksModel; cancel: boolean }) {
    this.popupForAddVisible = false;
    if (event.cancel) return;
    this._schedulerUtilities.isAppointmentFeched = false;

    const slotDetails = this._schedulerUtilities.getSlotDetails(this.selectedAppointemntToInsert);

    const isTaskValid = this.validateTaskForSlot(event.task, slotDetails);
    if (!isTaskValid) return;

    this.adjustTaskDates(event.task, slotDetails);
  }

  //--------------------------------- Add CallOff Using Drag And Drop ----------------------------------
  onAppointmentAdd = (e: DxSchedulerTypes.AppointmentDraggingAddEvent) => {
    this._schedulerUtilities.isAppointmentFeched = false;
    const slotDetails = this._schedulerUtilities.getSlotDetails(e.itemData);
    const task = this._schedulerUtilities.findTaskById(e.fromData.id);

    if (!task) {
      this._schedulerUtilities.isAppointmentFeched = true;
      this._schedulerUtilities.showErrorMessage('calloff not found in cancellation or outstanding tasks.');
      return;
    }

    const isTaskValid = this.validateTaskForSlot(task, slotDetails);
    if (!isTaskValid) return;

    this.adjustTaskDates(task, slotDetails);
  };

  private validateTaskForSlot(task: tasksModel, slotDetails: any): boolean {
    const taskDurationMinutes = this._schedulerUtilities.calculateTaskDuration(task, slotDetails.startDate);

    if (
      this._schedulerUtilities.isTaskExceedingAvailableTime(taskDurationMinutes, slotDetails) ||
      this._schedulerUtilities.checkPeriodConflict(slotDetails.startDate, taskDurationMinutes, slotDetails.ownerId)
    ) {
      this._schedulerUtilities.isAppointmentFeched = true;
      this._schedulerUtilities.showErrorMessage(
        'calloff cannot be added: Duration exceeds available time or conflicts with existing calloff.',
      );
      return false;
    }

    return true;
  }

  private adjustTaskDates(task: tasksModel, slotDetails: any) {
    const taskStartDate = this._schedulerUtilities.parseDate(task.dateScheduled);
    const taskEndDate = this._schedulerUtilities.parseDate(task.endDate);
    const slotStartDate = this._schedulerUtilities.parseDate(slotDetails.startDate);
    slotStartDate.setHours(taskStartDate.getHours(), taskStartDate.getMinutes(), 0, 0);
    const slotEndDate = this._schedulerUtilities.parseDate(slotDetails.endDate);

    if (taskStartDate.getTime() !== slotStartDate.getTime()) {
      this._schedulerUtilities.isAppointmentFeched = true;
      const confirmationMessage = this._schedulerUtilities.getDateMismatchMessage(taskStartDate, slotStartDate);
      this.message.confirm(confirmationMessage, 'Dates do not match!!', (result: boolean) => {
        if (result)
          this._schedulerUtilities.updateTaskDates(
            task,
            taskStartDate,
            taskEndDate,
            slotStartDate,
            slotEndDate,
            slotDetails,
          );
      });
    } else
      this._schedulerUtilities.updateTaskDates(
        task,
        taskStartDate,
        taskEndDate,
        slotStartDate,
        slotEndDate,
        slotDetails,
      );
  }

  //--------------------------------- Add CallOff Using Drag And Drop ----------------------------------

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
    this._schedulerUtilities.currentView = $event;
    this._schedulerUtilities.onCurrentDateChange(this._schedulerUtilities.currentDate, this.cdr, this.scheduler);
  }

  //------------------------------ Context Appointment Menu ------------------------------

  onAppointmentContextMenu({ appointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    this.disabled = false;
    this.target = appointmentClassName;
    const scheduler = this.scheduler.instance;
    const element = appointmentData as Appointment;
    const conditions = this._schedulerQueryService.getAppointmentCondition(element.typeId, element.status);

    if (conditions) this.contextMenuItems = this.getConditionBasedMenu(element);
    else if (element.isGhost) this.contextMenuItems = this.getGhostContextMenu(element);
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

  private getGhostContextMenu(element: Appointment): any[] {
    return [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Edit],
        onItemClick: () => this.updateAppointment(element),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.GoToCallOff],
        onItemClick: () => this._schedulerUtilities.onCallOffSearch(element.callref, this.scheduler, this.cdr),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
        onItemClick: () => this.deleteAppointment(element, true, true),
      },
    ];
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
    this._schedulerUtilities.isAppointmentFeched = false;

    this._schedulerCommand
      .UpdateCallOffStatus(params)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
      )
      .subscribe({
        next: () => {
          const index = this._schedulerUtilities.appointmentsData.findIndex((x) => x.callref === params.callRef);
          const element = this._schedulerUtilities.appointmentsData.find((x) => x.callref === params.callRef);

          if (index !== -1 && element) {
            element.status = params.newStatus;
            this._schedulerUtilities.appointmentsData[index] = element;
            if (
              params.newStatus === CallOffStatus.Completed &&
              this.selectedAppointmentForUpdateStatus.typeId === CallOffType.CallOff
            ) {
              this._schedulerUtilities.getTasks();
              this.updateAppointment(element);
            }
            this.scheduler.instance.updateAppointment(element, element);
            this._schedulerUtilities.showSuccessMessage(`Status updated for call off ${params.callRef} successfully`);
            this._schedulerUtilities.focusOnCallOff(params.callRef);
          }
        },
        error: (error) => {
          this._schedulerUtilities.showErrorMessage('Failed to update status.');
          console.error(`Failed to update status:: ${error}`);
        },
      });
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

  onCloseEditCallOffPopup(event: { appointment: Appointment; cancel: boolean }): void {
    if (this.isPopForEditSnag) this.isPopForEditSnag = false;
    if (this.isPopupEditCallOffVisible) this.isPopupEditCallOffVisible = false;
    if (this.isPopupEditMeetingVisible) this.isPopupEditMeetingVisible = false;
    if (event.cancel) return;
    const existingAppointment = this._schedulerUtilities.appointmentsData.filter((x) => x.id === event.appointment.id);

    existingAppointment.forEach((calloff) => {
      this.scheduler.instance.updateAppointment(calloff, event.appointment);
    });
    this._schedulerUtilities.focusOnCallOff(event.appointment.callref);
  }

  private deleteAppointment(appointmentData: Appointment, isRemove = false, isSingle = true): void {
    const action = isRemove ? 'Remove' : 'Delete';
    const messageText = `Are you sure you want to ${action} this '${appointmentData.text}' appointment?`;
    const titleText = `${action} Appointment`;

    const performDeletion = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .deleteCalloff(appointmentData.id, appointmentData.callref, isRemove, isSingle)
        .pipe(
          take(1),
          finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
        )
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            this.scheduler.instance.deleteAppointment(appointmentData);
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${appointmentData.callref}`);
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
          },
        });
    };

    const removeGhost = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .removeGhostFromCalendar(appointmentData.callref)
        .pipe(
          take(1),
          finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
        )
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            this.scheduler.instance.deleteAppointment(appointmentData);
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${appointmentData.callref}`);
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
          },
        });
    };

    if (!isRemove) {
      this.message.confirm(messageText, titleText, (result) => {
        if (result) performDeletion();
      });
    } else {
      if (appointmentData.isGhost) removeGhost();
      else performDeletion();
    }
  }

  //------------------------------ Context Cell Menu ------------------------------
  onCellContextMenu({ cellData }: DxSchedulerTypes.CellContextMenuEvent): void {
    this.disabled = false;
    this.target = cellClassName;
    const applicatorId = +cellData.groups.ownerId;
    this.selectedApplicator = this._schedulerUtilities.applicators.find((x) => x.id === Number(applicatorId));
    this.selectedAppointemntToInsert = new Appointment();
    this.selectedAppointemntToInsert.startDate = cellData.startDate;
    this.selectedAppointemntToInsert.endDate = cellData.endDate;
    this.selectedAppointemntToInsert.ownerId = [applicatorId];

    this.contextMenuItems = [
      {
        text: 'Schedule Call Off',
        icon: 'dx-icon-addtableheader',
        onItemClick: () => (this.popupForAddVisible = true),
      },
      {
        text: 'Schedule In Office',
        icon: 'dx-icon-columnproperties',
        onItemClick: () => this.openInOfficeDialog(cellData.startDate, [cellData.groups.ownerId]),
      },
      {
        text: 'Schedule Unavailable',
        icon: 'dx-icon-errorcircle',
        onItemClick: () => this.openUnavailableDialog(cellData.startDate, [cellData.groups.ownerId]),
      },
      {
        text: 'Go to Today',
        icon: 'dx-icon-arrowback',
        onItemClick: () => {
          this._schedulerUtilities.currentDate = new Date();
        },
      },
    ];
  }

  private openInOfficeDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'In Office', ownerId: ownerId, typeId: 6, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  private openUnavailableDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'Unavailable', ownerId: ownerId, typeId: 10, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  //-------------------------------------------------------------------------------------
  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }

  ngOnDestroy(): void {
    this.scheduler.instance.dispose();
    this._schedulerUtilities.applicators = [];
    this._schedulerUtilities.outStandingTasks = [];
    this._schedulerUtilities.cancellationTasks = [];
    this._schedulerUtilities.currentTasks = [];
    this._schedulerUtilities.cancellTasks = [];
    this._schedulerUtilities.customerList = [];
    this.popupInOfficData = null;
    this._schedulerUtilities.appointmentsData = [];
    this._schedulerUtilities.accordionData = [];
    this.isPopupInOfficeVisible = false;
    this._schedulerUtilities.outStandingTasksForPopup = [];
    this._schedulerUtilities.highlightedCallOff = null;
    this._schedulerUtilities.currentDate = new Date('2021-02-08T00:00:00.000Z');
    this.isPopupDetailforSelectedTaskVisible = false;
    this.selectedAppointment = null;
    this.isPopupEditCallOffVisible = false;
    this.isPopupEditMeetingVisible = false;
    this.selectedAppointmentToUpdate = new Appointment();
  }
}
