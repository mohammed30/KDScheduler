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
import { AppointmentDraggingAddEvent } from 'devextreme/ui/scheduler_types';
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
    private ngZone: NgZone,
    public cdr: ChangeDetectorRef,
    private _schedulerCommand: schedulerCommandService,
    private _schedulerQueryService: schedulerQueryService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    super(injector);
    this.fullScreenMode();
    _schedulerUtilities.onRefreshEvent(cdr);
    this.onAppointmentDragStart = this.onAppointmentDragStart.bind(this);
    this.onAppointmentDragMove = this.onAppointmentDragMove.bind(this);
    this.onAppointmentDragEnd = this.onAppointmentDragEnd.bind(this);
  }

  private fullScreenMode() {
    this._schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      this.isFullScreenMode = isFullScreen;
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

  onCallOffSearch(callRef: number): void {
    this._schedulerUtilities.isAppointmentFeched = false;
    this._schedulerQueryService
      .getCallOffByReference(callRef)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this._schedulerUtilities.isAppointmentFeched = true;
            this.cdr.detectChanges();
          });
        }),
        take(1),
      )
      .subscribe({
        next: (callOff) => {
          if (!callOff) {
            this._schedulerUtilities.showWarningMessage('CallOff not found');
            return;
          } else this._schedulerUtilities.onCurrentDateChange(new Date(callOff.datescheduled), this.cdr, callRef);
        },
        error: (err) => console.error('Error fetching CallOff:', err),
      });
  }

  //---------------------------------------------------------------------------------------------------

  private activeLines: HTMLElement[] = [];
  private draggedElement: HTMLElement | null = null;
  private appointmentElements: HTMLElement[] = [];
  private initialPositions: { [key: string]: { top: number; left: number } } = {};

  onAppointmentDragStart = (e: DxSchedulerTypes.AppointmentDraggingStartEvent) => {
    const callRef = e.itemData.callref;

    this.appointmentElements = Array.from(document.querySelectorAll(`[data-callref="${callRef}"]`)) as HTMLElement[];

    if (this.appointmentElements.length <= 1) return;

    this.clearLines();

    if (e.event.target instanceof HTMLElement) {
      this.draggedElement = e.event.target;

      this.initialPositions = {};
      this.appointmentElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        this.initialPositions[el.getAttribute('data-appointment-id') || ''] = { top: rect.top, left: rect.left };
      });

      this.updateLines();
    } else {
      console.error('The event target is not a valid HTMLElement.');
    }
  };

  onAppointmentDragMove = (e: DxSchedulerTypes.AppointmentDraggingMoveEvent) => {
    if (!e.itemData || !e.itemData.startDate || !e.itemData.endDate) return;

    // Get the event type
    const dragEvent = e.event as MouseEvent | TouchEvent;
    const itemKey = e.itemData.id; // Assuming `id` uniquely identifies each appointment

    // Determine the current drag position
    const currentPosition =
      dragEvent instanceof MouseEvent
        ? { top: dragEvent.clientY, left: dragEvent.clientX }
        : dragEvent.touches && dragEvent.touches[0]
          ? { top: dragEvent.touches[0].clientY, left: dragEvent.touches[0].clientX }
          : null;

    if (!currentPosition || !this.initialPositions[itemKey]) return;

    // Calculate movement in pixels
    const movementY = currentPosition.top - this.initialPositions[itemKey].top;

    // Convert pixel movement to time
    const pixelsPerMinute = this.calculatePixelsPerMinute();
    const movementInMinutes = Math.round(movementY / pixelsPerMinute) * 10; // Round to nearest 10 minutes

    if (movementInMinutes === 0) return; // No significant movement

    // Update start and end times
    const newStartDate = new Date(e.itemData.startDate);
    const newEndDate = new Date(e.itemData.endDate);

    newStartDate.setMinutes(newStartDate.getMinutes() + movementInMinutes);
    newEndDate.setMinutes(newEndDate.getMinutes() + movementInMinutes);

    // Snap to 10-minute intervals
    newStartDate.setMinutes(Math.round(newStartDate.getMinutes() / 10) * 10);
    newEndDate.setMinutes(Math.round(newEndDate.getMinutes() / 10) * 10);

    // Update the appointment data
    e.itemData.startDate = newStartDate;
    e.itemData.endDate = newEndDate;

    // Trigger Scheduler repaint
    this.scheduler.instance.repaint();
  };

  calculatePixelsPerMinute(): number {
    const cellHeight = document.querySelector('.dx-scheduler-time-panel-cell')?.clientHeight || 20; // Default to 20px if not found
    const cellDuration = 30; // Assuming each cell represents 30 minutes
    return cellHeight / cellDuration;
  }

  onAppointmentDragEnd = (e: DxSchedulerTypes.AppointmentDraggingEndEvent) => {
    this.draggedElement = null;
    this.appointmentElements = [];
    this.initialPositions = {};
    this.clearLines();
  };

  drawLineBetweenElements(startElement: HTMLElement, endElement: HTMLElement) {
    const startRect = startElement.getBoundingClientRect();
    const endRect = endElement.getBoundingClientRect();

    const startX = startRect.left + startRect.width / 2;
    const startY = startRect.bottom;
    const endX = endRect.left + endRect.width / 2;
    const endY = endRect.top;

    const length = Math.sqrt((endX - startX) ** 2 + (endY - startY) ** 2);
    const angle = Math.atan2(endY - startY, endX - startX) * (180 / Math.PI);

    const line = document.createElement('div');
    line.style.position = 'absolute';
    line.style.width = `${length}px`;
    line.style.height = '2px';
    line.style.backgroundColor = 'red';
    line.style.transformOrigin = '0 0';
    line.style.transform = `rotate(${angle}deg)`;
    line.style.top = `${startY}px`;
    line.style.left = `${startX}px`;
    line.style.zIndex = '1000';
    document.body.appendChild(line);
    this.activeLines.push(line);
  }

  updateLines() {
    this.clearLines();

    const sortedElements = [...this.appointmentElements].sort((a, b) => {
      return a.getBoundingClientRect().top - b.getBoundingClientRect().top;
    });

    for (let i = 0; i < sortedElements.length - 1; i++) {
      const startEl = sortedElements[i];
      const endEl = sortedElements[i + 1];

      const startId = startEl.getAttribute('data-appointment-id') || '';
      const endId = endEl.getAttribute('data-appointment-id') || '';

      if (!this.initialPositions[startId] || !this.initialPositions[endId]) continue;

      this.drawLineBetweenElements(startEl, endEl);
    }
  }

  clearLines() {
    this.activeLines.forEach((line) => line.remove());
    this.activeLines = [];
  }
  //----------------------------------------------------------------------------------------------------
  onAppointmentTooltipShowing(event: any): void {
    event.cancel = true;
    this.openPopupDetailforSelectedTask(event.appointments[0].appointmentData);
  }

  onTaskClick(task: any) {
    const taskData = this.findTaskDataById(task.id);

    if (taskData) {
      const appointment = this._schedulerUtilities.mappTaskModelToAppointmentModel(taskData);
      this.openPopupDetailforSelectedTask(appointment);
    }
  }

  private findTaskDataById(taskId: number) {
    return (
      this._schedulerUtilities.outStandingTasksForPopup.find((x) => x.id === taskId) ||
      this._schedulerUtilities.cancellTasks.find((x) => x.id === taskId)
    );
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

  onAppointmentRendered(e: any): void {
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

  onNewAppointmentAdded(newAppointment: Appointment) {
    this._schedulerUtilities.appointmentsData.push(newAppointment);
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
    const task = this.findTaskById(e.fromData.id);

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
      const confirmationMessage = this.getDateMismatchMessage(taskStartDate, slotStartDate);
      this.message.confirm(confirmationMessage, 'Dates do not match!!', (result: boolean) => {
        if (result) this.updateTaskDates(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
      });
    } else this.updateTaskDates(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
  }

  private updateTaskDates(
    task: tasksModel,
    taskStartDate: Date,
    taskEndDate: Date,
    slotStartDate: Date,
    slotEndDate: Date,
    slotDetails: any,
  ) {
    const updatedStartDate = this.adjustStartDate(taskStartDate, slotStartDate);
    task.dateScheduled = updatedStartDate.toISOString();

    const updatedEndDate = this.calculateEndDate(taskEndDate, updatedStartDate, taskStartDate, slotEndDate);
    task.endDate = updatedEndDate.toISOString();

    const result = this._schedulerUtilities.adjustTaskToAvailablePeriod(
      slotDetails.startDate,
      task,
      slotDetails.ownerId,
      slotDetails.endDate,
    );

    if (result.isTaskOverlapping) {
      this._schedulerUtilities.getTasks();
      this._schedulerUtilities.isAppointmentFeched = true;
      this._schedulerUtilities.showErrorMessage('calloff overlaps with existing calloffs. Please adjust the task.');
      return;
    }

    this.saveCallOff(task, result.startDateTime, result.endDateTime, slotDetails.ownerId);
  }

  private adjustStartDate(taskStartDate: Date, slotStartDate: Date): Date {
    const updatedStartDate = new Date(slotStartDate);
    updatedStartDate.setHours(taskStartDate.getHours(), taskStartDate.getMinutes(), taskStartDate.getSeconds(), 0);
    return updatedStartDate;
  }

  private calculateEndDate(taskEndDate: Date, updatedStartDate: Date, taskStartDate: Date, slotEndDate: Date): Date {
    if (taskEndDate.getTime() <= slotEndDate.getTime()) {
      const updatedEndDate = new Date(slotEndDate);
      updatedEndDate.setHours(taskEndDate.getHours(), taskEndDate.getMinutes(), taskEndDate.getSeconds(), 0);
      return updatedEndDate;
    }

    return new Date(updatedStartDate.getTime() + (taskEndDate.getTime() - taskStartDate.getTime()));
  }

  private getDateMismatchMessage(taskDate: Date, slotDate: Date): string {
    const formattedTaskDate = taskDate ? DateTime.fromJSDate(taskDate).toFormat('dd/MM/yyyy h:mm a') : 'N/A';
    const formattedSlotDate = slotDate ? DateTime.fromJSDate(slotDate).toFormat('dd/MM/yyyy h:mm a') : 'N/A';

    return `The target date ${formattedTaskDate} does not match the date you are trying to schedule ${formattedSlotDate}. Continue?`;
  }

  private findTaskById(taskId: number): tasksModel | null {
    const task = [...this._schedulerUtilities.currentTasks, ...this._schedulerUtilities.cancellTasks].find(
      (t) => t.id === taskId,
    );
    return task || null;
  }

  private saveCallOff(task: tasksModel, appointmentStart: Date, appointmentEnd: Date, ownerId: number): void {
    task.staffId = ownerId;
    task.endDate = appointmentEnd.toISOString();
    task.dateScheduled = appointmentStart.toISOString();
    task.isCancellation = this._schedulerUtilities.cancellTasks.some((t) => t.id === task.id);

    this.createAndAddCallOff(task);
  }

  private createAndAddCallOff(task: tasksModel): void {
    const model = this._schedulerUtilities.mapTaskModelToCallOffDto(task);

    this._schedulerCommand
      .createNewCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFeched = true)),
      )
      .subscribe({
        next: (res) => {
          this._schedulerUtilities.getTasks();
          const appointment = this._schedulerUtilities.mapAppointmentToCalloff(res);
          this.onNewAppointmentAdded(appointment);
          this._schedulerUtilities.focusOnCallOff(appointment.callref);
          this._schedulerUtilities.showSuccessMessage(`CallOff ${res.callref} assigned successfully`);
        },
        error: (err) => {
          this._schedulerUtilities.getTasks();
          console.error(err);
          this._schedulerUtilities.showErrorMessage('Failed to create a CallOff task.');
        },
      });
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
    this._schedulerUtilities.onCurrentDateChange(this._schedulerUtilities.currentDate, this.cdr);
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
        onItemClick: () => this.onCallOffSearch(element.callref),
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
            this._schedulerUtilities.focusOnCallOff(params.callRef);
            this._schedulerUtilities.showSuccessMessage(`Status updated for call off ${params.callRef} successfully`);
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
      this._schedulerUtilities.focusOnCallOff(calloff.callref);
    });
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
