import { ChangeDetectorRef, Component, EventEmitter, Injector, OnDestroy, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { schedulerQueryService } from './services/scheduler-query.service';
import { DxSchedulerComponent, DxSchedulerTypes } from 'devextreme-angular/ui/scheduler';
import { tasksModel } from './models/tasks-model';
import { Resource } from './models/applicator-model';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { Appointment, CalloffModel } from './models/calloff-model';
import { StatusClassesWithGradient } from './Enums/status-classes';
import { AppointmentCondition } from './Enums/appointment-condition';
import { SchedulerUtilitiesService } from './services/scheduler-utilities.service';
import Resizable from 'devextreme/ui/resizable';
import { ContextMenuItemKey, ContextMenuItemsConfig } from './Enums/ContextMenuItemKey';
import { CallOffType } from './Enums/call-off-type';
import { CallOffStatus } from './Enums/call-off-status';
import { finalize, take } from 'rxjs';
import { CompleteParams, SelectedServiceDto } from './models/selected-service-dto';
import { VCalloffService } from './models/vcall-off-service-model';
import { moreDetailCallOffPopupParamters } from './models/callOff-models-for-detail';
import { PopupInOffecDataModel } from './models/popup-inOffec-data-model';
import { schedulerCommandService } from './services/scheduler-command.service';
import { SchedulerMapperService } from './services/scheduler-mapper.service';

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

  disabled = true;
  groups: string[] = [];
  isFullScreenMode = false;
  selectedCallref!: number;
  selectedTask!: CalloffModel;
  isPopopNotesVisible = false;
  crossScrollingEnabled = false;
  selectedApplicator!: Resource;
  target = appointmentClassName;
  selectedAppointemntToInsert = new Appointment();

  // Popup Confirmation Complete Configurations
  completionDate: Date;
  isPartComplete = false;
  showPartComplete = false;
  isPopupForConfirmCompelteVisiable = false;
  selectedAppointmentForUpdateStatus: Appointment;
  selectedAppointmentToUpdate = new Appointment();

  popupInOfficData!: PopupInOffecDataModel;
  isPopForEditSnag = false;
  popupForAddVisible = false;
  isPopupAuditLogVisible = false;
  isPopupInOfficeVisible = false;
  isPopupEditMeetingVisible = false;
  isPopupEditCallOffVisible = false;

  constructor(
    injector: Injector,
    public cdr: ChangeDetectorRef,
    private _schedulerQuery: schedulerQueryService,
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    super(injector);
    this.fullScreenMode();
    _schedulerUtilities.onRefreshEvent(cdr, this.scheduler);
    this.onAppointmentDragEnd = this.onAppointmentDragEnd.bind(this);
    this.onAppointmentDragMove = this.onAppointmentDragMove.bind(this);
    this.onAppointmentDragStart = this.onAppointmentDragStart.bind(this);
  }

  private fullScreenMode() {
    this._schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      if (this.isFullScreenMode !== isFullScreen) {
        this.isFullScreenMode = isFullScreen;
        this._schedulerUtilities.isAppointmentFeched = false;
        setTimeout(() => {
          this.scheduler.instance.repaint();
          this._schedulerUtilities.isAppointmentFeched = true;
        }, 1000);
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

  //---------------------------------------------------------------------------------------------------

  onAppointmentDragStart = (e: DxSchedulerTypes.AppointmentDraggingStartEvent) => {
    const { callref, typeId, status, startDate, endDate } = e.itemData;
    const conditions = this._schedulerQuery.getAppointmentCondition(typeId, status);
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
        this._schedulerUtilities.isAppointmentFeched = true;
        return;
      }
      itemData.startDate = newStartDate;
      itemData.endDate = newEndDate;
      if (toItemData) itemData.ownerId = [newOwnerId];

      this._schedulerUtilities.saveUpdatedAppointment(itemData, e);
    }
  };

  //----------------------------------------------------------------------------------------------------

  onCellClick(e: any) {
    e.cancel = true;
  }

  onAppointmentTooltipShowing(event: DxSchedulerTypes.AppointmentTooltipShowingEvent): void {
    event.cancel = true;
    const appointment = event.appointments[0].appointmentData as Appointment;
    this._schedulerUtilities.openPopupDetailforSelectedTask(appointment);
  }

  onCloseDetailPopup() {
    this._schedulerUtilities.isPopupDetailforSelectedTaskVisible = false;
    this._schedulerUtilities.selectedAppointment = null;
  }

  onAppointmentRendered(e: DxSchedulerTypes.AppointmentRenderedEvent): void {
    const appointment = e.targetedAppointmentData || e.appointmentData;
    const appointmentElement = e.appointmentElement;

    if (!appointment || !appointmentElement) return;
    // const instance = Resizable.getInstance(appointmentElement) as Resizable;
    // instance.option('onResizeStart', this.onAssignedResizeStart.bind(this));
    // instance.option('onResizeEnd', this.onAssignedResizeEnd.bind(this));

    const { status, typeId, callref, note_count, index_staff_qty, isGhost } = appointment;
    const condition = this._schedulerQuery.getAppointmentCondition(typeId, status);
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
    const slotEndDate = this._schedulerUtilities.parseDate(slotDetails.endDate);

    if (taskStartDate) {
      slotStartDate.setHours(taskStartDate.getHours(), taskStartDate.getMinutes(), 0, 0);
    }

    if (!taskStartDate) {
      this.updateTaskAndRefresh(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
      return;
    }

    if (taskStartDate.getTime() === slotStartDate.getTime()) {
      this.updateTaskAndRefresh(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
      return;
    }

    this._schedulerUtilities.isAppointmentFeched = true;
    const confirmationMessage = this._schedulerUtilities.getDateMismatchMessage(taskStartDate, slotStartDate);

    this.message.confirm(confirmationMessage, 'Dates do not match!!', (result: boolean) => {
      if (result) {
        this.updateTaskAndRefresh(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
      }
    });
  }

  private updateTaskAndRefresh(
    task: tasksModel,
    taskStartDate: Date | null,
    taskEndDate: Date | null,
    slotStartDate: Date,
    slotEndDate: Date,
    slotDetails: any,
  ) {
    this._schedulerUtilities.updateTaskDates(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
    this.cdr.detectChanges();
  }

  onCurrentViewChange($event: any) {
    this._schedulerUtilities.currentView = $event;
    this._schedulerUtilities.onCurrentDateChange(this._schedulerUtilities.currentDate, this.cdr, this.scheduler);
  }
  //---------------------------------- Context menu -------------------------------------------------------
  contextMenuItems: any[] = [];

  onAppointmentContextMenu({ appointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    this.disabled = false;
    this.target = appointmentClassName;
    const scheduler = this.scheduler.instance;
    const element = appointmentData as Appointment;
    const conditions = this._schedulerQuery.getAppointmentCondition(element.typeId, element.status);

    if (conditions) this.contextMenuItems = this.getConditionBasedMenu(element);
    else if (element.isGhost) this.contextMenuItems = this.getGhostContextMenu(element);
    else {
      this.contextMenuItems = this.getDefaultMenuItems(element);
      this.addStatusSpecificItems(element);
    }
  }

  getConditionBasedMenu(element: Appointment): any[] {
    const isInOffice = element.typeId === CallOffType.InOffice;
    const isUnavailable = element.typeId === CallOffType.UnAvailable;
    const isSickAndHoliday = element.typeId === CallOffType.SickAndHoliday;

    if (isInOffice || isUnavailable)
      return [
        {
          ...ContextMenuItemsConfig[ContextMenuItemKey.Delete],
          onItemClick: () => this.deleteAppointment(element, false, true),
        },
      ];
    else if (isSickAndHoliday) return [];

    return [];
  }

  getGhostContextMenu(element: Appointment): any[] {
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

  getDefaultMenuItems(element: Appointment): any[] {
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
            onItemClick: () => this.deleteAppointment(element, false, true),
          };

    const removeMenuItem =
      element.index_staff_qty > 1
        ? {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            items: removeSubMenu,
          }
        : {
            ...ContextMenuItemsConfig[ContextMenuItemKey.RemoveFromCalendar],
            onItemClick: () => this.deleteAppointment(element, true, true),
          };

    return [
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Edit],
        onItemClick: () => this.updateAppointment(element),
      },
      {
        ...ContextMenuItemsConfig[ContextMenuItemKey.Preview],
        onItemClick: () => this.printPopupAsPDF(element.id, element.callref),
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

  private deleteAppointment(callOff: Appointment, isRemove = false, isSingle = true): void {
    const action = isRemove ? 'Remove' : 'Delete';
    const messageText = `Are you sure you want to ${action} this '${callOff.text}' appointment?`;
    const titleText = `${action} Appointment`;
    const schedulerInstance = this.scheduler.instance;

    const performDeletion = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .deleteCalloff(callOff.id, callOff.callref, isRemove, isSingle)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            if (isSingle) schedulerInstance.deleteAppointment(callOff);
            else {
              const callOffs = this._schedulerUtilities.appointmentsData.filter((x) => x.callref == callOff.callref);
              callOffs.forEach((callOff) => {
                schedulerInstance.deleteAppointment(callOff);
              });
            }
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${callOff.callref}`);
            this._schedulerUtilities.isAppointmentFeched = true;
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
            this._schedulerUtilities.isAppointmentFeched = true;
          },
        });
    };

    const removeGhost = () => {
      this._schedulerUtilities.isAppointmentFeched = false;
      this._schedulerCommand
        .removeGhostFromCalendar(callOff.callref)
        .pipe(
          take(1),
          finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
        )
        .subscribe({
          next: () => {
            this._schedulerUtilities.getTasks();
            if (isSingle) schedulerInstance.deleteAppointment(callOff);
            else {
              const callOffs = this._schedulerUtilities.appointmentsData.filter((x) => x.callref == callOff.callref);
              callOffs.forEach((callOff) => {
                schedulerInstance.deleteAppointment(callOff);
              });
            }
            this._schedulerUtilities.showSuccessMessage(`CallOff ${action}d successfully: ${callOff.callref}`);
          },
          error: (error) => {
            this._schedulerUtilities.showErrorMessage(`Failed to ${action} appointment.`);
            console.error(`Failed to ${action.toLowerCase()} appointment: ${error}`);
          },
        });
    };

    const performDelete = () => {
      if (callOff.isGhost) removeGhost();
      else performDeletion();
    };

    if (!isRemove) {
      this.message.confirm(messageText, titleText, (result: boolean) => {
        if (result) performDelete();
      });
    } else performDelete();
  }

  printPopupAsPDF(callOffId: number, callRef: number) {
    this._schedulerUtilities.isAppointmentFeched = false;
    this._schedulerQuery
      .exportCallOffToPdf(callOffId)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
      )
      .subscribe({
        next: (base64Pdf) => {
          const byteCharacters = atob(base64Pdf);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const file = new Blob([byteArray], { type: 'application/pdf' });
          const fileURL = URL.createObjectURL(file);
          const newTab = window.open();

          if (newTab) {
            newTab.document.write(`
            <html>
              <head>
                <title>Call Off Report ${callRef}</title>
              </head>
              <body style="margin:0;">
                <embed src="${fileURL}" type="application/pdf" width="100%" height="100%"/>
              </body>
            </html>
          `);
            newTab.document.close();
          }
        },
        error: (err) => {
          this._schedulerUtilities.showErrorMessage(`Error generating PDF: ${err.message}`);
        },
      });
  }

  addStatusSpecificItems(element: Appointment): void {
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
        (result: boolean) => {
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
        finalize(() => {
          this._schedulerUtilities.isAppointmentFeched = true;
        }),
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
            )
              this.updateAppointment(element);

            this._schedulerUtilities.getTasks();
            this.scheduler.instance.updateAppointment(this._schedulerUtilities.appointmentsData[index], element);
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

  //------------------------------------------------ cell context menu ---------------------------------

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

  openInOfficeDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'In Office', ownerId: ownerId, typeId: 6, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  openUnavailableDialog(startDate: Date, ownerId: number[]): void {
    this.popupInOfficData = { startDate, type: 'Unavailable', ownerId: ownerId, typeId: 10, status: 6 };
    this.isPopupInOfficeVisible = true;
  }

  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }

  //------------------------------------- Resize appointment ------------------------------------------------

  onAssignedResizeStart(e: any) {
    console.log('Resize Start', e);
    e.component.option('onResizing', this.onAssignedResizing.bind(this));
  }

  onAssignedResizing(e: any) {
    const appointment = e.itemData || e.appointmentData;
    if (!appointment) return;

    const newStartDate = appointment.startDate;
    let newEndDate = new Date(newStartDate.getTime() + e.size.height * 60000); // Convert pixels to minutes

    // Round to nearest 10 minutes
    let durationMinutes = (newEndDate.getTime() - newStartDate.getTime()) / (1000 * 60);
    durationMinutes = Math.round(durationMinutes / 10) * 10;
    newEndDate = new Date(newStartDate.getTime() + durationMinutes * 60 * 1000);

    // Apply temporary visual feedback (but don't update the backend yet)
    e.component.repaint();
  }

  onAssignedResizeEnd(e: any) {
    console.log('Resize End', e);
  }

  //---------------------------------------------------------------------------------------------------------------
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
    this._schedulerUtilities.isPopupDetailforSelectedTaskVisible = false;
    this._schedulerUtilities.selectedAppointment = null;
    this.isPopupEditCallOffVisible = false;
    this.isPopupEditMeetingVisible = false;
    this.selectedAppointmentToUpdate = new Appointment();
  }
}
