import { ChangeDetectorRef, Injectable, NgZone } from '@angular/core';
import { CallOffStatus } from '../Enums/call-off-status';
import { CallOffType } from '../Enums/call-off-type';
import { StatusClassesWithGradient, StatusClassesWithoutGradient } from '../Enums/status-classes';
import { customerListModel, Resource } from '../models/applicator-model';
import { tasksModel, Task, AccordionDataUpdate } from '../models/tasks-model';
import { DateTime } from 'luxon';
import { Appointment, CalloffModel } from '../models/calloff-model';
import { MessagesTypes } from '../Enums/dev-extreeme-meesages';
import { schedulerCommandService } from './scheduler-command.service';
import { schedulerQueryService } from './scheduler-query.service';
import { BehaviorSubject, finalize, forkJoin, Observable, switchMap, take, tap } from 'rxjs';
import { accordionModel } from '../models/accordion-model';
import { DxSchedulerComponent } from 'devextreme-angular';
import { SchedulerMapperService } from './scheduler-mapper.service';
import { AppointmentCondition } from '../Enums/appointment-condition';
import { moreDetailCallOffPopupParamters } from '../models/callOff-models-for-detail';

const defaultDate = '2021-11-15T00:00:00.000Z';
@Injectable()
export class SchedulerUtilitiesService {
  endDate!: Date;
  startDate!: Date;
  currentView = 'Week View';
  isAccordionVisible = false;
  isAppointmentFetched = false;
  showDeletedApplicators = false;
  applicators: Resource[] = [];
  outStandingTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  cancellTasks: tasksModel[] = [];
  currentTasks: tasksModel[] = [];
  private accordionDataSubject = new BehaviorSubject<accordionModel[]>([]);
  accordionData$ = this.accordionDataSubject.asObservable();

  get accordionData(): accordionModel[] {
    return this.accordionDataSubject.getValue();
  }
  setAccordionData(data: accordionModel[]) {
    this.accordionDataSubject.next(data);
  }

  appointmentsData: Appointment[] = [];
  customerList: customerListModel[] = [];
  readonly draggingGroupName = 'tasksGroup';
  currentDate: Date = new Date();
  outStandingTasksForPopup: tasksModel[] = [];
  highlightedCallOff: Appointment | null = null;
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";
  private isFullScreenSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  get isFullScreen$(): Observable<boolean> {
    return this.isFullScreenSubject.asObservable();
  }
  setFullScreen(isFullScreen: boolean): void {
    this.isFullScreenSubject.next(isFullScreen);
  }

  cellDuration = 600;
  schedulerViews = [
    this.createSchedulerView(this.cellDuration, 'Week View', 'timelineWeek'),
    this.createSchedulerView(this.cellDuration, 'Day View', 'timelineDay'),
    this.createSchedulerView(this.cellDuration, 'Month View', 'timelineMonth'),
  ];

  private cellHeightSubject = new BehaviorSubject<number>(36);
  cellHeight$ = this.cellHeightSubject.asObservable();

  setCellHeight(value: number) {
    this.cellHeightSubject.next(value);
  }

  //----------- ToolTip ------------------------
  private tooltipElement: HTMLElement | null = null;
  lastStartDate: Date | null = null;
  lastEndDate: Date | null = null;

  //---------- Redline --------------------------
  activeLines: HTMLElement[] = [];
  appointmentElements: HTMLElement[] = [];

  constructor(
    private ngZone: NgZone,
    private _schedulerQuery: schedulerQueryService,
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  private createSchedulerView(
    cellDuration: number,
    name: string,
    type: string,
    startDayHour: number = 8,
    endDayHour: number = 18,
    intervalCount: number = 1,
    firstDayOfWeek: number = 1,
    groupOrientation: string = 'vertical',
  ): any {
    return { name, type, startDayHour, endDayHour, intervalCount, firstDayOfWeek, groupOrientation, cellDuration };
  }

  showErrorMessage(message: string): void {
    this._schedulerCommand.ShowMessage(message, MessagesTypes.error);
  }

  showSuccessMessage(message: string) {
    this._schedulerCommand.ShowMessage(message, MessagesTypes.success);
  }

  showWarningMessage(message: string) {
    this._schedulerCommand.ShowMessage(message, MessagesTypes.warning);
  }

  //-------------------------------------------- GetStatuse Color------------------------------------------
  isPopupDetailforSelectedTaskVisible = false;
  selectedAppointment: moreDetailCallOffPopupParamters = null;
  onTaskClick(task: tasksModel) {
    const taskData = this.findTaskDataById(task.id);

    if (taskData) {
      const appointment = this._schedulerMapper.mappTaskModelToAppointmentModel(taskData);
      this.openPopupDetailforSelectedTask(appointment);
    }
  }

  openPopupDetailforSelectedTask(data: Appointment): void {
    const conditions = this._schedulerQuery.getAppointmentCondition(data.typeId, data.status);
    const { status, typeId, index_staff_qty, isGhost } = data;

    if (conditions) {
      const isInOffice = conditions === AppointmentCondition.IsInOffice;
      const isUnavailable = conditions === AppointmentCondition.IsUnavailable;
      const isSickAndHoliday = conditions === AppointmentCondition.IsSickAndHoliday;
      if (isUnavailable || isInOffice || isSickAndHoliday) return;
    }

    const color = this.getStatusColor(status, typeId, index_staff_qty, isGhost, true);
    this.selectedAppointment = { color: color, appointment: data };
    this.isPopupDetailforSelectedTaskVisible = true;
  }

  getStatusColor(
    status: number,
    typeId?: number,
    staffQTY?: number,
    isGhost = false,
    isAppointment = false,
    isCustomerPopup = false,
  ): string {
    let baseClass = this.getBaseStatusClass(status, typeId, isAppointment, isCustomerPopup, isGhost);
    let borderClass = '';

    if (staffQTY && staffQTY > 1) {
      baseClass = baseClass
        .split(' ')
        .filter((cls) => !cls.startsWith('!border'))
        .join(' ')
        .trim();
      borderClass = '!border !border-red-600';
    }

    return `${baseClass} ${borderClass}`.trim();
  }
  getSiteStatusColor(status: number): string {
    let baseClass = this.getBaseStatusSiteClass(status);
    let borderClass = '';

    // Apply border if staff quantity is more than 1
    // if (staffQTY && staffQTY > 1) {
    //   baseClass = baseClass
    //     .split(' ')
    //     .filter((cls) => !cls.startsWith('!border'))
    //     .join(' ')
    //     .trim();
    //   borderClass = '!border !border-red-600';
    // }

    return `${baseClass} ${borderClass}`.trim();
  }
  private getBaseStatusClass(
    status: number,
    typeId?: number,
    isAppointment = false,
    isCustomerPopup = false,
    isGhost = false,
  ): string {
    if (isGhost) return isAppointment ? StatusClassesWithGradient.Ghost : StatusClassesWithoutGradient.Ghost;
    const statusClassMap: Record<number, () => string> = {
      5: () => (isAppointment ? StatusClassesWithGradient.Default : StatusClassesWithoutGradient.Default),
      [CallOffStatus.Assigned]: () => this.getAssignedStatusClass(typeId, isAppointment, isCustomerPopup),
      [CallOffStatus.Completed]: () => this.getCompletedStatusClass(typeId, isAppointment),
      [CallOffStatus.PartComplete]: () =>
        isAppointment ? StatusClassesWithGradient.PartComplete : StatusClassesWithoutGradient.PartComplete,
      [CallOffStatus.PartAssigned]: () => this.getPartAssignedStatusClass(typeId, isAppointment),
      [CallOffStatus.Confirmed]: () => this.getConfirmedStatusClass(typeId, isAppointment),
      [CallOffStatus.UnAssigned]: () =>
        isAppointment ? StatusClassesWithGradient.UnAssigned : StatusClassesWithoutGradient.UnAssigned,
    };

    return (
      statusClassMap[status]?.() ??
      (isAppointment ? StatusClassesWithGradient.Default : StatusClassesWithoutGradient.Default)
    );
  }
  private getBaseStatusSiteClass(status: number): string {
    const statusClassMap: Record<number, () => string> = {
      0: () => 'bg-[#FECACA]', // UnAssigned
      2: () => 'bg-[#c8c8ff]', // Unauthorised
      4: () => 'bg-[#FFFFC8]', // UnAssigned2
      5: () => 'bg-[#9bcc9b]', // Reminder
      6: () => 'bg-[#C8FFC8]', // Assigned
      7: () => 'bg-[#c8c8ff]', // PartAssigned
      8: () => 'bg-[#64C864]', // Confirmed
      9: () => 'bg-[#FFC8FF]', // PartComplete
      10: () => 'bg-[#c8c8ff]', // Complete
      11: () => 'bg-[#85B7F2]', // CompleteSplit
    };

    // Fallback for unknown statuses
    return statusClassMap[status]?.() || 'bg-[#FECACA]'; // Default to UnAssigned color
  }

  private getAssignedStatusClass(typeId?: number, isAppointment = false, isCustomerPopup = false): string {
    const statusClassMap: Record<number, () => string> = {
      [CallOffType.UnAvailable]: () =>
        isAppointment ? StatusClassesWithGradient.Unavailable : StatusClassesWithoutGradient.Unavailable,
      [CallOffType.SiteVisit]: () =>
        isCustomerPopup
          ? isAppointment
            ? StatusClassesWithGradient.SiteVisit
            : StatusClassesWithoutGradient.SiteVisit
          : isAppointment
            ? StatusClassesWithGradient.MeetingCosmetic
            : StatusClassesWithoutGradient.MeetingCosmetic,
      [CallOffType.Snag]: () =>
        isAppointment ? StatusClassesWithGradient.AssignedSnag : StatusClassesWithoutGradient.AssignedSnag,
      [CallOffType.SnagExtra]: () =>
        isAppointment ? StatusClassesWithGradient.AssignedSnag : StatusClassesWithoutGradient.AssignedSnag,
      [CallOffType.Extra]: () =>
        isAppointment ? StatusClassesWithGradient.AssignedSnag : StatusClassesWithoutGradient.AssignedSnag,
      [CallOffType.Meeting]: () =>
        isCustomerPopup
          ? isAppointment
            ? StatusClassesWithGradient.Assigned
            : StatusClassesWithoutGradient.Assigned
          : isAppointment
            ? StatusClassesWithGradient.Meeting
            : StatusClassesWithoutGradient.Meeting,
      [CallOffType.InOffice]: () =>
        isAppointment ? StatusClassesWithGradient.InOffice : StatusClassesWithoutGradient.InOffice,
    };

    return (
      statusClassMap[typeId ?? -1]?.() ??
      (isAppointment ? StatusClassesWithGradient.Assigned : StatusClassesWithoutGradient.Assigned)
    );
  }

  private getCompletedStatusClass(typeId?: number, isAppointment?: boolean): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: isAppointment
        ? StatusClassesWithGradient.CompleteSnag
        : StatusClassesWithoutGradient.CompleteSnag,
      [CallOffType.SnagExtra]: isAppointment
        ? StatusClassesWithGradient.CompleteSnag
        : StatusClassesWithoutGradient.CompleteSnag,
      [CallOffType.Extra]: isAppointment
        ? StatusClassesWithGradient.CompleteSnag
        : StatusClassesWithoutGradient.CompleteSnag,
      [CallOffType.Meeting]: isAppointment
        ? StatusClassesWithGradient.MeetingCosmetic
        : StatusClassesWithoutGradient.MeetingCosmetic,
      [CallOffType.SickAndHoliday]: isAppointment
        ? StatusClassesWithGradient.SickAndHoliday
        : StatusClassesWithoutGradient.SickAndHoliday,
    };

    return (completedStatusClassMap[typeId ?? -1] ?? isAppointment)
      ? StatusClassesWithGradient.Completed
      : StatusClassesWithoutGradient.Completed;
  }

  private getConfirmedStatusClass(typeId?: number, isAppointment?: boolean): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: isAppointment
        ? StatusClassesWithGradient.ConfirmedSnag
        : StatusClassesWithoutGradient.ConfirmedSnag,
      [CallOffType.SnagExtra]: isAppointment
        ? StatusClassesWithGradient.ConfirmedSnag
        : StatusClassesWithoutGradient.ConfirmedSnag,
      [CallOffType.Extra]: isAppointment
        ? StatusClassesWithGradient.ConfirmedSnag
        : StatusClassesWithoutGradient.ConfirmedSnag,
      [CallOffType.Meeting]: isAppointment ? StatusClassesWithGradient.Meeting : StatusClassesWithoutGradient.Meeting,
    };

    return (completedStatusClassMap[typeId ?? -1] ?? isAppointment)
      ? StatusClassesWithGradient.Confirmed
      : StatusClassesWithoutGradient.Confirmed;
  }

  private getPartAssignedStatusClass(typeId?: number, isAppointment?: boolean): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.SiteVisit]: isAppointment
        ? StatusClassesWithGradient.SiteVisit
        : StatusClassesWithoutGradient.SiteVisit,
      [CallOffType.SnagExtra]: isAppointment
        ? StatusClassesWithGradient.SiteVisit
        : StatusClassesWithoutGradient.SiteVisit,
      [CallOffType.SnagCallOff]: isAppointment
        ? StatusClassesWithGradient.SiteVisit
        : StatusClassesWithoutGradient.SiteVisit,
      [CallOffType.Snag]: isAppointment
        ? StatusClassesWithGradient.UnAssigned
        : StatusClassesWithoutGradient.UnAssigned,
      [CallOffType.UnAvailable]: isAppointment
        ? StatusClassesWithGradient.Unavailable
        : StatusClassesWithoutGradient.Unavailable,
    };
    return (completedStatusClassMap[typeId ?? -1] ?? isAppointment)
      ? StatusClassesWithGradient.Assigned
      : StatusClassesWithoutGradient.Assigned;
  }
  //-----------------------------------------------------------------------------------------------------

  getApplicatorIcon(e: any): string {
    const applicator = e.data as Resource;
    switch (applicator.applicatorId) {
      case 1:
        return '../../../../assets/icons/applicator-standerd.svg';
      case 2:
        return '../../../../assets/icons/applicato-trainer.svg';
      case 3:
        return '../../../../assets/icons/applicator-trainee.svg';
      case 4:
        return '../../../../assets/icons/applicator-contracts-mgr.svg';
      default:
        return '../../../../assets/icons/applicator-standerd.svg';
    }
  }

  getTaskIcon(task: Task, currentTasks: tasksModel[]): string {
    const currentTask = currentTasks.find((x) => x.id === task.id);
    if (!currentTask) return '../../../../assets/icons/screwdriver-svgrepo-com.svg';
    const taskTypeId = currentTask?.typeId;
    switch (taskTypeId) {
      case CallOffType.Meeting || CallOffType.SiteVisit:
        return '../../../../assets/icons/employee-svgrepo-com.svg';
      case CallOffType.CallOff:
        return '../../../../assets/icons/call-off-icon.svg';

      default:
        return '../../../../assets/icons/screwdriver-svgrepo-com.svg';
    }
  }

  //------------------------------------------------------------------------------------------------------

  isWeekend(date: Date | null): boolean {
    return date ? date.getDay() === 0 || date.getDay() === 6 : false;
  }

  parseDate(date: any): Date | null {
    if (!date || new Date(date).getFullYear() === 1900) {
      return null;
    }
    return new Date(date);
  }

  calculateTaskDuration(task: tasksModel, slotStartDate: Date): number {
    const { startDateTime, endDateTime } = this.calculateTaskDates(task, slotStartDate);
    return (endDateTime.getTime() - startDateTime.getTime()) / (1000 * 60);
  }

  calculateTaskDates(task: tasksModel, slotStartDate: Date): { startDateTime: Date; endDateTime: Date } {
    const totalWorkingMinutes = 10 * 60;
    const workingStartTime = new Date(slotStartDate);
    workingStartTime.setHours(8, 0, 0, 0);

    const startDateTime = new Date(workingStartTime);
    const taskDurationMinutes = (task.duration / 100) * totalWorkingMinutes;
    const endDateTime = new Date(startDateTime.getTime() + taskDurationMinutes * 60 * 1000);

    return { startDateTime, endDateTime };
  }

  calculateAvailableTimeInSlot(slotStart: Date, slotEnd: Date, ownerId: number): number {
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

  calculateAvailablePeriodsInSlot(slotStart: Date, slotEnd: Date, ownerId: number): { start: Date; end: Date }[] {
    const appointmentsInSlot = this.appointmentsData
      .filter((appointment: Appointment) => {
        const appointmentStart = new Date(appointment.startDate);
        const appointmentEnd = new Date(appointment.endDate);

        return appointment.ownerId[0] === ownerId && appointmentStart < slotEnd && appointmentEnd > slotStart;
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    const availablePeriods: { start: Date; end: Date }[] = [];

    let currentStart = new Date(slotStart);

    appointmentsInSlot.forEach((appointment: any) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      if (currentStart < appointmentStart) {
        availablePeriods.push({
          start: new Date(currentStart),
          end: new Date(appointmentStart),
        });
      }

      currentStart = new Date(Math.max(currentStart.getTime(), appointmentEnd.getTime()));
    });

    if (currentStart < slotEnd) {
      availablePeriods.push({
        start: new Date(currentStart),
        end: new Date(slotEnd),
      });
    }

    return availablePeriods;
  }

  getSlotDetails(slotData: any): { startDate: Date; endDate: Date; ownerId: number } {
    if (!slotData) {
      throw new Error('Invalid slot data provided.');
    }

    const { startDate, endDate, ownerId } = slotData;

    if (!(startDate instanceof Date) || !(endDate instanceof Date)) {
      throw new Error('Invalid date format in slot data.');
    }

    const normalizedOwnerId = Array.isArray(ownerId) ? ownerId[0] : ownerId;

    if (typeof normalizedOwnerId !== 'number') {
      throw new Error('Invalid ownerId format in slot data.');
    }

    return {
      startDate,
      endDate,
      ownerId: normalizedOwnerId,
    };
  }

  isTaskExceedingAvailableTime(
    taskDurationMinutes: number,
    slotDetails: { startDate: Date; endDate: Date; ownerId: number },
  ): boolean {
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(
      slotDetails.startDate,
      slotDetails.endDate,
      slotDetails.ownerId,
    );
    return taskDurationMinutes > availableTimeInSlot;
  }

  adjustTaskDatesIfNecessary(
    task: tasksModel,
    slotDetails: { startDate: Date; endDate: Date; ownerId: number },
  ): { startDateTime: Date; endDateTime: Date } {
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(
      slotDetails.startDate,
      slotDetails.endDate,
      slotDetails.ownerId,
    );

    let { startDateTime, endDateTime } = this.calculateTaskDates(task, slotDetails.startDate);

    if (availableTimeInSlot < 600) {
      startDateTime = new Date(slotDetails.startDate);
      endDateTime = new Date(slotDetails.startDate.getTime() + availableTimeInSlot * 60 * 1000);
    }

    return { startDateTime, endDateTime };
  }

  checkPeriodConflict(slotStart: Date, taskDuration: number, ownerId: number): boolean {
    const taskEndTime = new Date(slotStart.getTime() + taskDuration * 60 * 1000);

    const appointmentsInSlot = this.appointmentsData.filter((appointment: Appointment) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      return appointment.ownerId[0] === ownerId && appointmentStart < taskEndTime && appointmentEnd > slotStart;
    });

    return appointmentsInSlot.length > 0;
  }

  adjustTaskToAvailablePeriod(
    slotStart: Date,
    task: tasksModel,
    ownerId: number,
    slotEnd: Date,
  ): { startDateTime: Date; endDateTime: Date; isTaskOverlapping: boolean } {
    const taskStart = new Date(task.dateScheduled);
    const taskEnd = new Date(task.endDate);

    // Get appointments that overlap the slot
    const appointmentsInSlot = this.appointmentsData
      .filter((appointment: Appointment) => {
        const appointmentStart = new Date(appointment.startDate);
        const appointmentEnd = new Date(appointment.endDate);
        return appointment.ownerId[0] === ownerId && appointmentStart < slotEnd && appointmentEnd > slotStart;
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    // Check for overlap with other appointments or slot bounds
    const isTaskOverlapping = appointmentsInSlot.some((appointment) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      return (taskStart < appointmentEnd && taskEnd > appointmentStart) || taskStart < slotStart || taskEnd > slotEnd;
    });

    // If overlapping, show an error message
    if (isTaskOverlapping) {
      this.showErrorMessage(`The task overlaps with existing appointments or exceeds the slot limits.`);
      return { startDateTime: taskStart, endDateTime: taskEnd, isTaskOverlapping };
    }

    // Loop to handle multi-day tasks
    let currentSlotStart = slotStart;
    let currentSlotEnd = slotEnd;
    while (taskEnd > currentSlotEnd) {
      // Extend the slot to the next working day
      currentSlotStart = new Date(currentSlotEnd);
      currentSlotStart.setDate(currentSlotStart.getDate() + 1); // Move to the next day
      currentSlotStart.setHours(8, 0, 0, 0); // Start of the next working day
      currentSlotEnd = new Date(currentSlotStart.getTime() + 10 * 60 * 60 * 1000); // 8-hour working day (adjust as needed)
    }

    // If the task fits after extending the slots
    if (taskStart >= slotStart && taskEnd <= currentSlotEnd) {
      return { startDateTime: taskStart, endDateTime: taskEnd, isTaskOverlapping: false };
    }

    // Task spans multiple days, return the final extended slot
    return { startDateTime: slotStart, endDateTime: currentSlotEnd, isTaskOverlapping: false };
  }

  adjustAppointmentToAvailablePeriod(
    slotStart: Date,
    callOff: Appointment,
    ownerId: number,
    slotEnd: Date,
  ): { startDateTime: Date; endDateTime: Date; isTaskOverlapping: boolean } {
    const calloffStart = callOff.datescheduled.toJSDate();
    const callOffEnd = callOff.endDate;

    // Get appointments that overlap the slot
    const appointmentsInSlot = this.appointmentsData
      .filter((appointment: Appointment) => {
        const appointmentStart = new Date(appointment.startDate);
        const appointmentEnd = new Date(appointment.endDate);
        return appointment.ownerId[0] === ownerId && appointmentStart < slotEnd && appointmentEnd > slotStart;
      })
      .sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    // Check for overlap with other appointments or slot bounds
    const isTaskOverlapping = appointmentsInSlot.some((appointment) => {
      const appointmentStart = new Date(appointment.startDate);
      const appointmentEnd = new Date(appointment.endDate);

      return (
        (calloffStart < appointmentEnd && callOffEnd > appointmentStart) ||
        calloffStart < slotStart ||
        callOffEnd > slotEnd
      );
    });

    // If overlapping, show an error message
    if (isTaskOverlapping) {
      this.showErrorMessage(`The task overlaps with existing appointments or exceeds the slot limits.`);
      return { startDateTime: calloffStart, endDateTime: callOffEnd, isTaskOverlapping };
    }

    // Loop to handle multi-day tasks
    let currentSlotStart = slotStart;
    let currentSlotEnd = slotEnd;
    while (callOffEnd > currentSlotEnd) {
      // Extend the slot to the next working day
      currentSlotStart = new Date(currentSlotEnd);
      currentSlotStart.setDate(currentSlotStart.getDate() + 1); // Move to the next day
      currentSlotStart.setHours(8, 0, 0, 0); // Start of the next working day
      currentSlotEnd = new Date(currentSlotStart.getTime() + 10 * 60 * 60 * 1000); // 8-hour working day (adjust as needed)
    }

    // If the task fits after extending the slots
    if (calloffStart >= slotStart && callOffEnd <= currentSlotEnd) {
      return { startDateTime: calloffStart, endDateTime: callOffEnd, isTaskOverlapping: false };
    }

    // Task spans multiple days, return the final extended slot
    return { startDateTime: slotStart, endDateTime: currentSlotEnd, isTaskOverlapping: false };
  }

  //---------------------------------------------------------------------------------------------------------------------------
  onCallOffSearch(callRef: number, scheduler: DxSchedulerComponent, cdr: ChangeDetectorRef): void {
    this.isAppointmentFetched = false;
    this.fetchCallOffByReference(callRef, cdr, scheduler);
  }

  private fetchCallOffByReference(callRef: number, cdr: ChangeDetectorRef, scheduler: DxSchedulerComponent): void {
    this._schedulerQuery
      .getCallOffByReference(callRef)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isAppointmentFetched = true;
            cdr.detectChanges();
          });
        }),
        take(1),
      )
      .subscribe({
        next: (callOff) => this.handleFetchedCallOff(callOff, callRef, cdr, scheduler),
        error: (err) => console.error('Error fetching CallOff:', err),
      });
  }

  private handleFetchedCallOff(
    callOff: CalloffModel,
    callRef: number,
    cdr: ChangeDetectorRef,
    scheduler: DxSchedulerComponent,
  ): void {
    if (!callOff) {
      this.showWarningMessage('CallOff not found');
      return;
    }

    const scheduledDate = new Date(callOff.datescheduled);
    this.onCurrentDateChange(scheduledDate, cdr, scheduler, callRef);
  }

  onRefreshEvent(cdr: ChangeDetectorRef, scheduler: DxSchedulerComponent) {
    this.onCurrentDateChange(this.currentDate, cdr, scheduler, null);
    this.getTasks();
    this.getApplicators();
  }

  getTasks() {
    forkJoin({
      outstandingTasks: this._schedulerQuery.getOutstandingCallOffs().pipe(take(1)),
      cancellationTasks: this._schedulerQuery.getCancellationCallOffs().pipe(take(1)),
    })
      .pipe(take(1))
      .subscribe({
        next: ({ outstandingTasks, cancellationTasks }) => {
          this.outStandingTasksForPopup = outstandingTasks;
          this.outStandingTasks = outstandingTasks.map((task: tasksModel) => ({
            id: task.id,
            text: task.callDesc,
            callRef: task.callRef,
          }));

          this.cancellationTasks = cancellationTasks.map((task: tasksModel) => ({
            id: task.id,
            text: task.callDesc,
            callRef: task.callRef,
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
    this.setAccordionData([
      {
        title: 'Outstanding Call-Offs',
        tasks: accordionDataUpdate.filterOutStandingTasks,
      },
      {
        title: 'Cancellation Call-Offs',
        tasks: accordionDataUpdate.filterCancellationTasks,
      },
    ]);
  }

  getApplicators() {
    this._schedulerQuery
      .getApplicators(this.showDeletedApplicators)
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

  onCurrentDateChange(
    newDate: Date,
    cdr: ChangeDetectorRef,
    scheduler: DxSchedulerComponent,
    callRef: number | null,
  ): void {
    this.isAppointmentFetched = false;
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

    this.getTasksByDateRange(startDateISO, endDateISO, callRef, cdr, scheduler);
  }

  private getTasksByDateRange(
    startDate: string,
    endDate: string,
    callRef: number,
    cdr: ChangeDetectorRef,
    scheduler: DxSchedulerComponent,
  ): void {
    this.fetchTasksAndCustomers(startDate, endDate, callRef, scheduler)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isAppointmentFetched = true;
            cdr.detectChanges();
          });
        }),
        take(1),
      )
      .subscribe({
        error: (error) => {
          this.showErrorMessage('An error occurred while fetching data');
          console.error(`An error occurred: ${error}`);
        },
      });
  }

  private fetchTasksAndCustomers(startDate: string, endDate: string, callRef: number, scheduler: DxSchedulerComponent) {
    return this._schedulerQuery.getTasksByDateRange(startDate, endDate).pipe(
      tap((callOffs) => {
        this.appointmentsData = callOffs;
        if (callRef > 0) {
          const task = callOffs.find((task) => task.callref === +callRef);
          if (task) {
            this.highlightedCallOff = task;
            this.updateSchedulerWithHighlight(scheduler);
          } else {
            this.showWarningMessage('CallOff not found');
            return;
          }
        }
      }),
      switchMap(() =>
        this._schedulerQuery.getCustomersByDateRange(startDate, endDate).pipe(
          tap((customers) => {
            this.customerList = customers;
          }),
        ),
      ),
    );
  }

  private updateSchedulerWithHighlight(scheduler: DxSchedulerComponent): void {
    const schedulerInstance = scheduler.instance;
    schedulerInstance.option('onContentReady', (args: any) => {
      const scrollable = args.component.getWorkSpaceScrollable();
      const scrollInstance = scrollable?.instance();

      const appointmentElement = document.querySelector(
        `.dx-scheduler-appointment[data-callref="${this.highlightedCallOff.callref}"]`,
      );

      if (appointmentElement) {
        const element = appointmentElement as HTMLElement;
        this.applyHighlightStyles(element);

        const startTime = new Date(this.highlightedCallOff.startDate);
        const startDayHour = this.getStartDayHour();
        const cellDuration = this.getCellDuration();
        const horizontalOffset = ((startTime.getHours() - startDayHour) * 60 + startTime.getMinutes()) / cellDuration;
        const groupIndex = this.applicators.findIndex((x) => x.id === this.highlightedCallOff.ownerId[0]);
        const cellHeight = this.getCellHeight(scheduler);
        const verticalOffset = groupIndex * cellHeight;

        scrollInstance.scrollTo({
          left: horizontalOffset * this.getCellWidth(scheduler),
          top: verticalOffset,
        });

        setTimeout(() => this.removeHighlightStyles(element), 3000);
      }
    });
  }

  private getCellDuration(): number {
    const currentView = this.schedulerViews.find((view) => view.name === this.currentView);
    return currentView ? currentView.cellDuration : 10;
  }

  private getStartDayHour(): number {
    const currentView = this.schedulerViews.find((view) => view.name === this.currentView);
    return currentView ? currentView.startDayHour : 8;
  }

  getCellWidth(scheduler: DxSchedulerComponent): number {
    const schedulerElement = scheduler.instance.element();
    const timePanelCell = schedulerElement.querySelector('.dx-scheduler-date-table-cell') as HTMLElement;
    return timePanelCell?.offsetWidth || 50;
  }

  getCellHeight(scheduler: DxSchedulerComponent): number {
    const schedulerElement = scheduler.instance.element();
    const timePanelCell = schedulerElement.querySelector('.dx-scheduler-cell-sizes-vertical') as HTMLElement;
    return timePanelCell?.offsetHeight || 50;
  }

  findTaskDataById(taskId: number) {
    return this.outStandingTasksForPopup.find((x) => x.id === taskId) || this.cancellTasks.find((x) => x.id === taskId);
  }
  //---------------------------------------------------------------------------------

  focusOnCallOff(callRef: number): void {
    const appointmentElements = document.querySelectorAll(`[data-callref="${callRef}"]`);

    appointmentElements.forEach((element) => {
      const htmlElement = element as HTMLElement;
      this.applyHighlightStyles(htmlElement);
      setTimeout(() => this.removeHighlightStyles(htmlElement), 3000);
    });
  }

  private applyHighlightStyles(element: HTMLElement): void {
    element.style.boxShadow = '0 0 10px rgba(0, 0, 255, 0.8)';
    element.style.border = '2px solid blue';
    element.style.transition = 'all 0.5s ease-in-out';
  }

  private removeHighlightStyles(element: HTMLElement): void {
    element.style.boxShadow = '';
    element.style.border = '';
    element.style.transition = '';
  }

  //------------------------------------- add new call-off ---------------------------------------

  updateTaskDates(
    task: tasksModel,
    taskStartDate: Date,
    taskEndDate: Date,
    slotStartDate: Date,
    slotEndDate: Date,
    slotDetails: any,
  ) {
    const updatedStartDate = this.adjustStartDate(taskStartDate, slotStartDate);
    task.dateScheduled = updatedStartDate.toISOString();

    const updatedEndDate = this.calculateEndDate(
      taskEndDate,
      updatedStartDate,
      taskStartDate,
      slotEndDate,
      task.duration,
    );
    task.endDate = updatedEndDate.toISOString();

    const result = this.adjustTaskToAvailablePeriod(
      slotDetails.startDate,
      task,
      slotDetails.ownerId,
      slotDetails.endDate,
    );

    if (result.isTaskOverlapping) {
      this.getTasks();
      this.isAppointmentFetched = true;
      this.showErrorMessage('calloff overlaps with existing calloffs. Please adjust the task.');
      return;
    }

    this.saveCallOff(task, result.startDateTime, result.endDateTime, slotDetails.ownerId);
  }

  updateAppointmentDates(
    callOff: Appointment,
    callOffStartDate: Date,
    callOffEndDate: Date,
    slotStartDate: Date,
    slotEndDate: Date,
    slotDetails: any,
  ) {
    const updatedStartDate = this.adjustStartDate(callOffStartDate, slotStartDate);
    callOff.datescheduled = DateTime.fromJSDate(updatedStartDate);

    const updatedEndDate = this.calculateEndDate(
      callOffEndDate,
      updatedStartDate,
      callOffStartDate,
      slotEndDate,
      callOff.duration,
    );
    callOff.endDate = updatedEndDate;

    const result = this.adjustAppointmentToAvailablePeriod(
      slotDetails.startDate,
      callOff,
      slotDetails.ownerId,
      slotDetails.endDate,
    );

    if (result.isTaskOverlapping) {
      this.getTasks();
      this.isAppointmentFetched = true;
      this.showErrorMessage('calloff overlaps with existing calloffs. Please adjust the task.');
      return;
    }

    this.updateCallOff(callOff);
  }

  private adjustStartDate(taskStartDate: Date, slotStartDate: Date): Date {
    const updatedStartDate = new Date(slotStartDate);
    if (taskStartDate)
      updatedStartDate.setHours(taskStartDate.getHours(), taskStartDate.getMinutes(), taskStartDate.getSeconds(), 0);
    else updatedStartDate.setHours(8, 0, 0, 0);
    return updatedStartDate;
  }

  private calculateEndDate(
    taskEndDate: Date | null,
    updatedStartDate: Date,
    taskStartDate: Date | null,
    slotEndDate: Date,
    taskDurationPercent: number | null,
  ): Date {
    const WORK_DAY_HOURS = 10;
    const WORK_DAY_MINUTES = WORK_DAY_HOURS * 60;
    const START_HOUR = 8;
    const END_HOUR = 18;

    if (taskEndDate) {
      if (taskEndDate.getTime() <= slotEndDate.getTime()) {
        const updatedEndDate = new Date(slotEndDate);
        updatedEndDate.setHours(taskEndDate.getHours(), taskEndDate.getMinutes(), taskEndDate.getSeconds(), 0);
        return updatedEndDate;
      }
      return new Date(
        updatedStartDate.getTime() + (taskEndDate.getTime() - (taskStartDate?.getTime() || updatedStartDate.getTime())),
      );
    }

    let remainingMinutes = 0;

    if (taskDurationPercent !== null) remainingMinutes = (taskDurationPercent / 100) * WORK_DAY_MINUTES;
    else if (taskStartDate) remainingMinutes = (updatedStartDate.getTime() - taskStartDate.getTime()) / 60000;
    else return new Date(slotEndDate);

    let currentDate = new Date(updatedStartDate);
    let startTime = new Date(currentDate);

    if (updatedStartDate.getHours() >= END_HOUR) {
      currentDate.setDate(currentDate.getDate() + 1);
      startTime.setDate(currentDate.getDate());
      startTime.setHours(START_HOUR, 0, 0, 0);
    } else if (updatedStartDate.getHours() < START_HOUR) startTime.setHours(START_HOUR, 0, 0, 0);
    else startTime = new Date(updatedStartDate);

    while (remainingMinutes > 0) {
      const availableMinutesToday =
        WORK_DAY_MINUTES - ((startTime.getHours() - START_HOUR) * 60 + startTime.getMinutes());

      if (remainingMinutes <= availableMinutesToday) return new Date(startTime.getTime() + remainingMinutes * 60000);

      remainingMinutes -= availableMinutesToday;
      currentDate.setDate(currentDate.getDate() + 1);
      startTime.setDate(currentDate.getDate());
      startTime.setHours(START_HOUR, 0, 0, 0);
    }

    return startTime;
  }

  getDateMismatchMessage(taskDate: Date, slotDate: Date): string {
    const formattedTaskDate = taskDate ? DateTime.fromJSDate(taskDate).toFormat('dd/MM/yyyy h:mm a') : 'N/A';
    const formattedSlotDate = slotDate ? DateTime.fromJSDate(slotDate).toFormat('dd/MM/yyyy h:mm a') : 'N/A';

    return `The target date ${formattedTaskDate} does not match the date you are trying to schedule ${formattedSlotDate}. Continue?`;
  }

  findTaskById(taskId: number): tasksModel | null {
    const task = [...this.currentTasks, ...this.cancellTasks].find((t) => t.id === taskId);
    return task || null;
  }

  private saveCallOff(task: tasksModel, appointmentStart: Date, appointmentEnd: Date, ownerId: number): void {
    task.staffId = ownerId;
    task.endDate = appointmentEnd.toISOString();
    task.dateScheduled = appointmentStart.toISOString();
    task.isCancellation = this.cancellTasks.some((t) => t.id === task.id);

    this.createAndAddCallOff(task);
  }

  private createAndAddCallOff(task: tasksModel): void {
    const model = this._schedulerMapper.mapTaskModelToCallOffDto(task);

    this._schedulerCommand
      .createNewCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFetched = true)),
      )
      .subscribe({
        next: (res) => {
          this.getTasks();
          const appointment = this._schedulerMapper.mapAppointmentToCallOff(res);
          this.onNewAppointmentAdded(appointment);
          this.appointmentsData
            .filter((x) => x.callref == appointment.callref)
            .forEach((callOff) => {
              callOff.index_staff_qty = appointment.index_staff_qty;
            });
          this.focusOnCallOff(appointment.callref);
          this.showSuccessMessage(`CallOff ${res.callref} assigned successfully`);
        },
        error: (err) => {
          this.getTasks();
          console.error(err);
          this.showErrorMessage('Failed to create a CallOff task.');
        },
      });
  }

  onNewAppointmentAdded(newAppointment: Appointment) {
    this.appointmentsData.push(newAppointment);
  }

  updateCallOff(updatedModel: Appointment): void {
    const model = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(updatedModel);

    this._schedulerCommand
      .updateSnagCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFetched = true)),
      )
      .subscribe({
        next: () => {
          this.showSuccessMessage(`Meeting ${updatedModel.callref} updated successfully`);
          this.appointmentsData;
        },
        error: (error) => {
          console.error('Failed to update snag', error);
          this.showErrorMessage('Failed to update snag');
        },
      });
  }

  //---------------------------------------- ToolTip ---------------------------------------------------

  showDragTooltip(event: MouseEvent, startDate: Date, endDate: Date) {
    if (!this.tooltipElement) {
      this.tooltipElement = document.createElement('div');
      this.tooltipElement.className =
        'absolute bg-gray-800 text-white text-sm py-2 px-3 rounded-lg shadow-lg whitespace-pre-line z-50 pointer-events-none';
      document.body.appendChild(this.tooltipElement);
    }

    this.lastStartDate = startDate;
    this.lastEndDate = endDate;

    this.tooltipElement.innerText = this.formatTooltipText(this.lastStartDate, this.lastEndDate);
    this.updateTooltipPosition(event);
  }

  updateDragTooltip(event: MouseEvent, startDate: Date, endDate: Date) {
    if (this.tooltipElement) {
      this.lastStartDate = startDate;
      this.lastEndDate = endDate;
      this.tooltipElement.innerText = this.formatTooltipText(this.lastStartDate, this.lastEndDate);
      this.updateTooltipPosition(event);
    }
  }

  calculateUpdatedDate(baseDate: Date, minutesToAdd: number): Date {
    const workDayStartHour = 8;
    const workDayEndHour = 18;

    let currentDate = new Date(baseDate);
    let remainingMinutes = minutesToAdd;

    while (remainingMinutes !== 0) {
      const currentDayStart = new Date(currentDate);
      currentDayStart.setHours(workDayStartHour, 0, 0, 0);

      const currentDayEnd = new Date(currentDate);
      currentDayEnd.setHours(workDayEndHour, 0, 0, 0);

      if (remainingMinutes > 0) {
        if (currentDate < currentDayStart) {
          currentDate = new Date(currentDayStart);
        }

        if (currentDate >= currentDayEnd) {
          currentDate.setDate(currentDate.getDate() + 1);
          currentDate.setHours(workDayStartHour, 0, 0, 0);
          continue;
        }

        const availableMinutes = (currentDayEnd.getTime() - currentDate.getTime()) / (1000 * 60);

        if (remainingMinutes <= availableMinutes) {
          currentDate.setMinutes(currentDate.getMinutes() + remainingMinutes);
          remainingMinutes = 0;
        } else {
          remainingMinutes -= availableMinutes;
          currentDate.setDate(currentDate.getDate() + 1);
          currentDate.setHours(workDayStartHour, 0, 0, 0);
        }
      } else {
        // Handle backward drag (negative minutesToAdd)
        if (currentDate > currentDayEnd) {
          currentDate = new Date(currentDayEnd);
        }

        if (currentDate <= currentDayStart) {
          currentDate.setDate(currentDate.getDate() - 1);
          currentDate.setHours(workDayEndHour, 0, 0, 0);
          continue;
        }

        const availableMinutes = (currentDate.getTime() - currentDayStart.getTime()) / (1000 * 60);

        if (Math.abs(remainingMinutes) <= availableMinutes) {
          currentDate.setMinutes(currentDate.getMinutes() + remainingMinutes);
          remainingMinutes = 0;
        } else {
          remainingMinutes += availableMinutes;
          currentDate.setDate(currentDate.getDate() - 1);
          currentDate.setHours(workDayEndHour, 0, 0, 0);
        }
      }
    }

    return currentDate;
  }

  private updateTooltipPosition(event: MouseEvent) {
    if (!this.tooltipElement) return;

    const tooltipRect = this.tooltipElement.getBoundingClientRect();
    const viewportWidth = window.innerWidth;

    let top = event.clientY - tooltipRect.height - 30;
    let left = event.clientX - tooltipRect.width / 2;

    if (top < 0) top = event.clientY + 20;
    if (left < 0) left = 10;
    if (left + tooltipRect.width > viewportWidth) left = viewportWidth - tooltipRect.width - 10;

    this.tooltipElement.style.top = `${top}px`;
    this.tooltipElement.style.left = `${left}px`;
  }

  private formatTooltipText(startDate: Date, endDate: Date): string {
    return `Start: ${this.formatDate(startDate)}\nEnd: ${this.formatDate(endDate)}`;
  }

  private formatDate(date: Date): string {
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  hideDragTooltip() {
    if (this.tooltipElement) {
      this.tooltipElement.remove();
      this.tooltipElement = null;
    }
  }

  //----------------------------------- RedLines ----------------------------------------------------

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
    Object.assign(line.style, {
      position: 'absolute',
      width: `${length}px`,
      height: '2px',
      backgroundColor: 'red',
      transformOrigin: '0 0',
      transform: `rotate(${angle}deg)`,
      top: `${startY}px`,
      left: `${startX}px`,
      zIndex: '1000',
    });

    return line;
  }

  updateLines(targetElement: HTMLElement) {
    this.clearLines();

    const sortedElements = this.appointmentElements
      .map((el) => ({ element: el, rect: el.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top);

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < sortedElements.length; i++) {
      if (sortedElements[i].element !== targetElement) {
        const line = this.drawLineBetweenElements(targetElement, sortedElements[i].element);
        fragment.appendChild(line);
        this.activeLines.push(line);
      }
    }

    document.body.appendChild(fragment);
  }

  clearLines() {
    this.activeLines.forEach((line) => line.remove());
    this.activeLines = [];
  }

  //--------------------------------------------------------------------

  checkForOverlap(newStartDate: Date, newEndDate: Date, ownerId: number, appointmentId: number): boolean {
    const appointmentsForOwner = this.appointmentsData.filter(
      (appointment: Appointment) => appointment.ownerId[0] === ownerId && appointment.id !== appointmentId,
    );

    for (const appointment of appointmentsForOwner) {
      const existingStart = new Date(appointment.startDate);
      const existingEnd = new Date(appointment.endDate);

      if (
        (newStartDate >= existingStart && newStartDate < existingEnd) ||
        (newEndDate > existingStart && newEndDate <= existingEnd) ||
        (newStartDate <= existingStart && newEndDate >= existingEnd)
      ) {
        return true;
      }
    }

    return false;
  }

  saveUpdatedAppointment(appointment: Appointment, e: any) {
    const hoursDifference = appointment.startDate.getHours() - 8;
    const minutesDifference = appointment.startDate.getMinutes();
    appointment.start_time = hoursDifference * 6 + Math.floor(minutesDifference / 10);
    const model = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(appointment);
    const originalAppointment = { ...appointment };
    const index = this.appointmentsData.findIndex(
      (a: Appointment) => a.id === appointment.id && a.isGhost == appointment.isGhost,
    );

    if (index !== -1) {
      this.appointmentsData[index] = { ...appointment };
      this.lastStartDate = null;
      this.lastEndDate = null;
    }

    this._schedulerCommand
      .UpdateCallOffStartTimeAndStaff(model)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFetched = true)),
      )
      .subscribe({
        error: (err) => {
          console.error(err.message);
          if (index !== -1) this.appointmentsData[index] = { ...originalAppointment };
          e.cancel = true;
        },
      });
  }

  //----------------------------------- Date Mismatch ----------------------------------------------------

  handleDateMismatch(
    task: tasksModel,
    taskStartDate: Date,
    taskEndDate: Date | null,
    slotStartDate: Date,
    slotEndDate: Date,
    slotDetails: any,
    message: any,
  ) {
    this.isAppointmentFetched = true;

    this._schedulerQuery
      .getMaxDateForCallRef(task.callRef)
      .pipe(take(1))
      .subscribe({
        next: (maxDate) => {
          if (maxDate && new Date(maxDate).getDate() != slotStartDate.getDate()) {
            message.error(
              `This callOff has already been part scheduled for ${new Date(maxDate).toLocaleDateString('en-GB')}.\nPlease add this callOff to the same date.`,
            );
            return;
          } else {
            const confirmationMessage = this.getDateMismatchMessage(taskStartDate, slotStartDate);
            message.confirm(confirmationMessage, 'Dates do not match!!', (result: boolean) => {
              if (result) {
                this.updateTaskDates(task, taskStartDate, taskEndDate, slotStartDate, slotEndDate, slotDetails);
              }
            });
          }
        },
        error: (err) => {
          console.error(err);
        },
      });
  }

  //----------------------------------- Sort Tasks by Proximity ----------------------------------------------------
  originalTasksMap: { [applicatorId: number]: Appointment[] } = {};

  sortTasksByProximity(applicatorId: number, scheduler: DxSchedulerComponent, message: any) {
    message.confirm('Are you sure you want to resort the call-offs?', 'Confirmation', (result: boolean) => {
      if (result) {
        this.isAppointmentFetched = false;

        setTimeout(() => {
          try {
            const tasks = this.getTasksForApplicator(applicatorId);
            this.originalTasksMap[applicatorId] = tasks.map((task) => ({ ...task }));

            const groupedTasks = this.groupTasksByDate([...tasks]);
            const sortedTasks = this.sortAndScheduleTasks(groupedTasks);
            this.updateAppointmentsData(sortedTasks, applicatorId);
            scheduler.instance.updateAppointment(this.originalTasksMap[applicatorId], sortedTasks);
          } catch (error) {
            console.error('Error sorting tasks:', error);
          } finally {
            this.isAppointmentFetched = true;
          }
        });
      }
    });
  }

  restoreOriginalSort(applicatorId: number, scheduler: DxSchedulerComponent) {
    this.isAppointmentFetched = false;
    setTimeout(() => {
      try {
        if (this.originalTasksMap[applicatorId]) {
          this.updateAppointmentsData(this.originalTasksMap[applicatorId], applicatorId);

          delete this.originalTasksMap[applicatorId];
          scheduler.instance.updateAppointment(this.originalTasksMap[applicatorId], this.appointmentsData);
        }
      } catch (error) {
        console.error('Error restoring original sort:', error);
      } finally {
        this.isAppointmentFetched = true;
      }
    }, 0);
  }

  saveSortedTasks(applicatorId: number, scheduler: DxSchedulerComponent, message: any) {
    message.confirm('Are you sure you want to save the sorted call-offs?', 'Confirmation', (result: boolean) => {
      if (result) {
        this.isAppointmentFetched = false;
        delete this.originalTasksMap[applicatorId];
        scheduler.instance.repaint();
      }
    });
  }

  private getTasksForApplicator(applicatorId: number) {
    return this.appointmentsData.filter((task) =>
      task.isGhost ? task.ownerId[1] === applicatorId : task.ownerId[0] === applicatorId,
    );
  }

  private groupTasksByDate(tasks: Appointment[]) {
    const groupedTasks: { [date: string]: Appointment[] } = {};
    tasks.forEach((task) => {
      const taskDate = DateTime.fromJSDate(task.startDate).toFormat('yyyy-MM-dd');
      if (!groupedTasks[taskDate]) groupedTasks[taskDate] = [];
      groupedTasks[taskDate].push(task);
    });
    return groupedTasks;
  }

  private sortAndScheduleTasks(groupedTasks: { [date: string]: Appointment[] }) {
    Object.keys(groupedTasks).forEach((dateKey) => {
      const dailyTasks = groupedTasks[dateKey];
      const { tasksWithAddress, tasksWithoutAddress } = this.separateTasksByAddress(dailyTasks);
      const sortedAddressTasks = this.sortTasksByAddress(tasksWithAddress);

      groupedTasks[dateKey] = this.scheduleDailyTasks([...sortedAddressTasks, ...tasksWithoutAddress]);
    });

    return Object.values(groupedTasks).flat();
  }

  private separateTasksByAddress(tasks: Appointment[]) {
    return {
      tasksWithAddress: tasks.filter((task) => task.postalCode),
      tasksWithoutAddress: tasks.filter((task) => !task.postalCode),
    };
  }

  private sortTasksByAddress(tasks: Appointment[]) {
    if (tasks.length === 0) return tasks;

    const referenceAddress = 'CV13 0QB'; // kirby postal code

    return tasks.sort(
      (a, b) =>
        this.calculateDistance(a.postalCode, referenceAddress) - this.calculateDistance(b.postalCode, referenceAddress),
    );
  }

  private calculateDistance(address1: string, address2: string): number {
    const code1 = this.getPostalCodeNumber(address1);
    const code2 = this.getPostalCodeNumber(address2);
    return Math.abs(code1 - code2);
  }

  private getPostalCodeNumber(address: string): number {
    const match = address?.match(/^[A-Z]{1,2}\d+/i);
    if (!match) return 0;
    const numeric = match[0].match(/\d+/);
    return numeric ? parseInt(numeric[0]) : 0;
  }

  private scheduleDailyTasks(tasks: any[]) {
    const endHour = 18;
    let currentHour = 8;
    let currentMinute = 0;
    let lastTaskOfDay = null;

    tasks.forEach((task) => {
      if (currentHour >= endHour) {
        lastTaskOfDay = task;
        return;
      }

      const baseDate = DateTime.fromJSDate(task.startDate);
      task.startDate = baseDate.set({ hour: currentHour, minute: currentMinute }).toJSDate();
      task.start_time = (currentHour - 8) * 6 + Math.floor(currentMinute / 10);

      const taskDurationMinutes = this.cellDuration * (task.duration / 100.0);
      task.endDate = this.calculateUpdatedDate(task.startDate, taskDurationMinutes);

      currentMinute += taskDurationMinutes;
      while (currentMinute >= 60) {
        currentMinute -= 60;
        currentHour += 1;
      }
    });

    if (lastTaskOfDay) {
      const lastTaskDate = DateTime.fromJSDate(lastTaskOfDay.startDate);
      lastTaskOfDay.startDate = lastTaskDate.set({ hour: 17, minute: 30 }).toJSDate();
      lastTaskOfDay.start_time = (17 - 8) * 6 + Math.floor(30 / 10);
    }

    return tasks;
  }

  private updateAppointmentsData(sortedTasks: Appointment[], applicatorId: number) {
    const otherTasks = this.appointmentsData.filter((task) => task.ownerId[0] !== applicatorId);
    this.appointmentsData = [...sortedTasks, ...otherTasks];
  }
}
