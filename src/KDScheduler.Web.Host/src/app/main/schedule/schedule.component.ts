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
import { SchedulerContextMenuService } from './services/scheduler-context-menu.service';
import Resizable from 'devextreme/ui/resizable';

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
  selectedTask!: CalloffModel;
  crossScrollingEnabled = false;
  selectedApplicator!: Resource;
  target = appointmentClassName;
  selectedAppointemntToInsert = new Appointment();

  constructor(
    injector: Injector,
    public cdr: ChangeDetectorRef,
    private _schedulerQuery: schedulerQueryService,
    public _schedulerUtilities: SchedulerUtilitiesService,
    public _schedulerContextMenu: SchedulerContextMenuService,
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
    this._schedulerContextMenu.openPopupDetailforSelectedTask(appointment);
  }

  onAppointmentRendered(e: DxSchedulerTypes.AppointmentRenderedEvent): void {
    const appointment = e.targetedAppointmentData || e.appointmentData;
    const appointmentElement = e.appointmentElement;

    if (!appointment || !appointmentElement) return;
    const instance = Resizable.getInstance(appointmentElement) as Resizable;
    instance.option('onResizeStart', this.onAssignedResizeStart.bind(this));
    instance.option('onResizeEnd', this.onAssignedResizeEnd.bind(this));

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
    this._schedulerContextMenu.popupForAddVisible = false;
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
    if (taskStartDate) slotStartDate.setHours(taskStartDate.getHours(), taskStartDate.getMinutes(), 0, 0);
    const slotEndDate = this._schedulerUtilities.parseDate(slotDetails.endDate);
    if (!taskStartDate) {
      this._schedulerUtilities.updateTaskDates(
        task,
        taskStartDate,
        taskEndDate,
        slotStartDate,
        slotEndDate,
        slotDetails,
      );
    } else if (taskStartDate.getTime() !== slotStartDate.getTime()) {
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

  onCurrentViewChange($event: any) {
    this._schedulerUtilities.currentView = $event;
    this._schedulerUtilities.onCurrentDateChange(this._schedulerUtilities.currentDate, this.cdr, this.scheduler);
  }
  //---------------------------------- Context menu -------------------------------------------------------
  onAppointmentContextMenu({ appointmentData }: DxSchedulerTypes.AppointmentContextMenuEvent) {
    this.disabled = false;
    this.target = appointmentClassName;
    const scheduler = this.scheduler.instance;
    const element = appointmentData as Appointment;
    const conditions = this._schedulerQuery.getAppointmentCondition(element.typeId, element.status);

    if (conditions)
      this._schedulerContextMenu.contextMenuItems = this._schedulerContextMenu.getConditionBasedMenu(
        element,
        this.scheduler,
        this.message,
        this.cdr,
      );
    else if (element.isGhost)
      this._schedulerContextMenu.contextMenuItems = this._schedulerContextMenu.getGhostContextMenu(
        element,
        scheduler,
        this.cdr,
        this.message,
      );
    else {
      this._schedulerContextMenu.contextMenuItems = this._schedulerContextMenu.getDefaultMenuItems(
        element,
        this.scheduler,
        this.message,
        this.cdr,
      );
      this._schedulerContextMenu.addStatusSpecificItems(element, scheduler, this.cdr);
    }
  }

  onCellContextMenu({ cellData }: DxSchedulerTypes.CellContextMenuEvent): void {
    this.disabled = false;
    this.target = cellClassName;
    const applicatorId = +cellData.groups.ownerId;
    this.selectedApplicator = this._schedulerUtilities.applicators.find((x) => x.id === Number(applicatorId));
    this.selectedAppointemntToInsert = new Appointment();
    this.selectedAppointemntToInsert.startDate = cellData.startDate;
    this.selectedAppointemntToInsert.endDate = cellData.endDate;
    this.selectedAppointemntToInsert.ownerId = [applicatorId];

    this._schedulerContextMenu.contextMenuItems = [
      {
        text: 'Schedule Call Off',
        icon: 'dx-icon-addtableheader',
        onItemClick: () => (this._schedulerContextMenu.popupForAddVisible = true),
      },
      {
        text: 'Schedule In Office',
        icon: 'dx-icon-columnproperties',
        onItemClick: () => this._schedulerContextMenu.openInOfficeDialog(cellData.startDate, [cellData.groups.ownerId]),
      },
      {
        text: 'Schedule Unavailable',
        icon: 'dx-icon-errorcircle',
        onItemClick: () =>
          this._schedulerContextMenu.openUnavailableDialog(cellData.startDate, [cellData.groups.ownerId]),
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

  onContextMenuItemClick(e: DxContextMenuTypes.ItemClickEvent) {
    (e.itemData as unknown & { onItemClick: Function }).onItemClick(e);
  }
  //------------------------------------- Resize appointment ------------------------------------------------

  onAssignedResizeStart(e: any) {
    console.log('Resize Start', e);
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
    this._schedulerContextMenu.popupInOfficData = null;
    this._schedulerUtilities.appointmentsData = [];
    this._schedulerUtilities.accordionData = [];
    this._schedulerContextMenu.isPopupInOfficeVisible = false;
    this._schedulerUtilities.outStandingTasksForPopup = [];
    this._schedulerUtilities.highlightedCallOff = null;
    this._schedulerContextMenu.isPopupDetailforSelectedTaskVisible = false;
    this._schedulerContextMenu.selectedAppointment = null;
    this._schedulerContextMenu.isPopupEditCallOffVisible = false;
    this._schedulerContextMenu.isPopupEditMeetingVisible = false;
    this._schedulerContextMenu.selectedAppointmentToUpdate = new Appointment();
  }
}
