import { ChangeDetectorRef, Injectable, NgZone, ViewChild } from '@angular/core';
import { CallOffStatus } from '../Enums/call-off-status';
import { CallOffType } from '../Enums/call-off-type';
import { StatusClassesSite, StatusClassesWithGradient, StatusClassesWithoutGradient } from '../Enums/status-classes';
import { customerListModel, Resource } from '../models/applicator-model';
import { tasksModel, Task, AccordionDataUpdate } from '../models/tasks-model';
import { DateTime } from 'luxon';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { Appointment, appointmentUpdateModel, CalloffModel } from '../models/calloff-model';
import { MessagesTypes } from '../Enums/dev-extreeme-meesages';
import { schedulerCommandService } from './scheduler-command.service';
import { schedulerQueryService } from './scheduler-query.service';
import { BehaviorSubject, finalize, forkJoin, Observable, switchMap, take, tap } from 'rxjs';
import { accordionModel } from '../models/accordion-model';
import { DxSchedulerComponent } from 'devextreme-angular';
import { throttle } from 'lodash';

const defaultDate = '2021-11-15T00:00:00.000Z';
@Injectable()
export class SchedulerUtilitiesService {
  endDate!: Date;
  startDate!: Date;
  currentView = 'Week View';
  isAccordionVisible = false;
  isAppointmentFeched = false;
  applicators: Resource[] = [];
  outStandingTasks: Task[] = [];
  cancellationTasks: Task[] = [];
  cancellTasks: tasksModel[] = [];
  currentTasks: tasksModel[] = [];
  accordionData: accordionModel[] = [];
  appointmentsData: Appointment[] = [];
  customerList: customerListModel[] = [];
  readonly draggingGroupName = 'tasksGroup';
  currentDate: Date = new Date(defaultDate);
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
    this.createSchedulerView('Week View', 'timelineWeek'),
    this.createSchedulerView('Day View', 'timelineDay'),
    this.createSchedulerView('Month View', 'timelineMonth'),
  ];

  constructor(
    private ngZone: NgZone,
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  private createSchedulerView(
    name: string,
    type: string,
    startDayHour: number = 8,
    endDayHour: number = 18,
    intervalCount: number = 1,
    firstDayOfWeek: number = 1,
    groupOrientation: string = 'vertical',
  ): any {
    return { name, type, startDayHour, endDayHour, intervalCount, firstDayOfWeek, groupOrientation };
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
      0: () => 'bg-[#FECACA]',               // UnAssigned
      2: () => 'bg-[#c8c8ff]',               // Unauthorised
      4: () => 'bg-[#FFFFC8]',               // UnAssigned2
      5: () => 'bg-[#9bcc9b]',               // Reminder
      6: () => 'bg-[#C8FFC8]',               // Assigned
      7: () => 'bg-[#c8c8ff]',               // PartAssigned
      8: () => 'bg-[#64C864]',               // Confirmed
      9: () => 'bg-[#FFC8FF]',               // PartComplete
      10: () => 'bg-[#c8c8ff]',              // Complete
      11: () => 'bg-[#85B7F2]',              // CompleteSplit
    };
  
    // Fallback for unknown statuses
    return statusClassMap[status]?.() || 'bg-[#FECACA]';  // Default to UnAssigned color
  }
  // private getBaseStatusSiteClass(status: number): string {
  //   debugger;
  
  //   const statusClassMap: Record<number, () => string> = {
  //     0: () => StatusClassesSite.UnAssigned,
  //     2: () => StatusClassesSite.Unauthorised,
  //     4: () => StatusClassesSite.UnAssigned2,
  //     5: () => StatusClassesSite.Reminder,
  //     6: () => StatusClassesSite.Assigned,
  //     7: () => StatusClassesSite.PartAssigned,
  //     8: () => StatusClassesSite.Confirmed,
  //     9: () => StatusClassesSite.PartComplete,
  //     10: () => StatusClassesSite.Complete,
  //     11: () => StatusClassesSite.CompleteSplit,
  //   };
  
  //   // Explicit check for status == 0 or undefined
  //   if (status === 0 || status === undefined) {
  //     return StatusClassesSite.UnAssigned;
  //   }
  
  //   // Return matched status class or fallback to UnAssigned
  //   return statusClassMap[status]?.() || StatusClassesSite.UnAssigned;
  // }
  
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

  //-------------------------------------------------------- mapping objects ----------------------------------------------

  mappTaskModelToAppointmentModel(data: tasksModel): Appointment {
    const appointment = new Appointment();
    appointment.id = data.id;
    appointment.am = data.aM;
    appointment.start_time = data.startTime;
    appointment.duration = data.duration;
    appointment.notes = data.notes;
    appointment.text = data.callDesc;
    appointment.text = data.callDesc;
    appointment.status = data.status;
    appointment.typeId = data.typeId;
    appointment.callref = data.callRef;
    appointment.ownerId = [data.staffId];
    appointment.sitetext = data.siteText;
    appointment.duration = data.duration;
    appointment.job_notes = data.jobNotes;
    appointment.totalprice = data.totalPrice;
    appointment.requestedBy = data.requestedBy;
    appointment.endDate = new Date(data.endDate);
    appointment.next_available = data.nextAvailable;
    appointment.hide_site_notes = data.hideSiteNotes;
    appointment.description = data.serviceDescription;
    appointment.index_staff_qty = data.indexStaffQty;
    appointment.hide_spec_notes = data.hideSpecNotes;
    appointment.plot_description = data.plotDescription;
    appointment.startDate = new Date(data.dateScheduled);

    return appointment;
  }

  mapAppointmentDataToModel(appointmentData: Appointment): appointmentUpdateModel {
    return {
      am: appointmentData.am,
      siteId: appointmentData.siteId,
      colors: appointmentData.colors,
      staffId: appointmentData.ownerId[0],
      otherPrice: appointmentData.notesprice,
      start_time: appointmentData.start_time,
      status: appointmentData.status,
      typeId: appointmentData.typeId,
      date: appointmentData.startDate,
      callRef: appointmentData.callref,
      endDate: appointmentData.endDate,
      duration: appointmentData.duration,
      notes: appointmentData.notes?.trim(),
      startDate: appointmentData.startDate,
      site: appointmentData.sitetext.trim(),
      otherJobs: appointmentData.notes?.trim(),
      percentageOfDay: appointmentData.duration,
      title: appointmentData.description.trim(),
      noOfStaff: appointmentData.index_staff_qty,
      jobNotes: appointmentData.job_notes?.trim(),
      applicatorPrice: appointmentData.totalprice,
      datescheduled: appointmentData.datescheduled,
      requestBy: appointmentData.requestedBy.trim(),
      hideSiteNotes: appointmentData.hide_site_notes,
      plots: appointmentData.plot_description.trim(),
      fitToCancellation: appointmentData.next_available,
      hideSpecificationNotes: appointmentData.hide_spec_notes,
    } as appointmentUpdateModel;
  }

  mapModelToAppointmentData(appointmentUpdateModel: appointmentUpdateModel): Appointment {
    return {
      am: appointmentUpdateModel.am,
      siteId: appointmentUpdateModel.siteId,
      colors: appointmentUpdateModel.colors,
      ownerId: [appointmentUpdateModel.staffId],
      notesprice: appointmentUpdateModel.otherPrice,
      start_time: appointmentUpdateModel.start_time,
      status: appointmentUpdateModel.status,
      typeId: appointmentUpdateModel.typeId,
      startDate: appointmentUpdateModel.date,
      callref: appointmentUpdateModel.callRef,
      endDate: appointmentUpdateModel.endDate,
      duration: appointmentUpdateModel.duration,
      notes: appointmentUpdateModel.notes?.trim(),
      sitetext: appointmentUpdateModel.site?.trim(),
      description: appointmentUpdateModel.title?.trim(),
      index_staff_qty: appointmentUpdateModel.noOfStaff,
      job_notes: appointmentUpdateModel.jobNotes?.trim(),
      totalprice: appointmentUpdateModel.applicatorPrice,
      datescheduled: appointmentUpdateModel.datescheduled,
      requestedBy: appointmentUpdateModel.requestBy?.trim(),
      hide_site_notes: appointmentUpdateModel.hideSiteNotes,
      plot_description: appointmentUpdateModel.plots?.trim(),
      next_available: appointmentUpdateModel.fitToCancellation,
      hide_spec_notes: appointmentUpdateModel.hideSpecificationNotes,
    } as Appointment;
  }

  mapAppointmentUpdateModelToCallOffDTO(callOffData: appointmentUpdateModel): CalloffDto {
    const model = new CalloffDto();

    model.am = callOffData.am;
    model.notes = callOffData.notes;
    model.status = callOffData.status;
    model.sitetext = callOffData.site;
    model.typeid = callOffData.typeId;
    model.colours = callOffData.colors;
    model.callref = callOffData.callRef;
    model.duration = callOffData.duration;
    model.job_notes = callOffData.jobNotes;
    model.notesprice = callOffData.otherPrice;
    model.requested_by = callOffData.requestBy;
    model.plot_description = callOffData.plots;
    model.service_description = callOffData.title;
    model.index_staff_qty = callOffData.noOfStaff;
    model.totalprice = callOffData.applicatorPrice;
    model.datescheduled = callOffData.datescheduled;
    model.hide_site_notes = callOffData.hideSiteNotes;
    model.next_available = callOffData.fitToCancellation;
    model.hide_spec_notes = callOffData.hideSpecificationNotes;

    const baseStartHour = 8;
    const hoursDifference = callOffData.startDate.getHours() - baseStartHour;
    const minutesDifference = callOffData.startDate.getMinutes();

    model.start_time = hoursDifference * 6 + Math.floor(minutesDifference / 10);

    return model;
  }

  mapAppointmentModelToCallOffDtoModel(task: Appointment): CalloffDto {
    const model = new CalloffDto();
    model.id = task.id;
    model.am = task.am;
    model.colours = task.colors;
    model.notes = task.notes;
    model.status = task.status;
    model.siteid = task.siteId;
    model.typeid = task.typeId;
    model.callref = task.callref;
    model.duration = task.duration;
    model.sitetext = task.sitetext;
    model.staffid = task.ownerId[0];
    model.ftc_staffid = task.ownerId[1];
    model.created_by = task.createdBy;
    model.ftc_status = task.ftcStatus;
    model.totalprice = task.totalprice;
    model.job_notes = task.job_notes;
    model.note_count = task.note_count;
    model.notesprice = task.notesprice;
    model.requested_by = task.requestedBy;
    model.datescheduled = task.datescheduled;
    model.next_available = task.next_available;
    model.index_staff_qty = task.index_staff_qty;
    model.hide_site_notes = task.hide_site_notes;
    model.hide_spec_notes = task.hide_spec_notes;
    model.service_description = task.description;
    model.endDate = DateTime.fromJSDate(task.endDate);
    model.startDate = DateTime.fromJSDate(task.startDate);
    model.plot_description = task.plot_description.trim();
    model.text = ![CallOffType.Snag, CallOffType.Extra, CallOffType.SnagExtra].includes(task.typeId)
      ? `${task.text}\n${task.sitetext}`
      : task.text;

    const baseStartHour = 8;
    const hoursDifference = task.startDate.getHours() - baseStartHour;
    const minutesDifference = task.startDate.getMinutes();

    model.start_time = hoursDifference * 6 + Math.floor(minutesDifference / 10);
    model.ftc_datescheduled = task.ftc_datescheduled;
    model.ftc_duration = task.ftc_duration;
    model.ftc_start_time = task.ftc_start_time;
    model.ftc_status = task.ftc_status;
    return model;
  }

  mapAppointmentToCalloff(model: CalloffDto): Appointment {
    const task = new Appointment();
    task.id = model.id;
    task.am = model.am;
    task.colors = model.colours;
    task.notes = model.notes;
    task.status = model.status;
    task.siteId = model.siteid;
    task.typeId = model.typeid;
    task.callref = model.callref;
    task.duration = model.duration;
    task.sitetext = model.sitetext;
    task.ownerId = [model.staffid, model.ftc_staffid];
    task.createdBy = model.created_by;
    task.ftcStatus = model.ftc_status;
    task.totalprice = model.totalprice;
    task.job_notes = model.job_notes;
    task.note_count = model.note_count;
    task.notesprice = model.notesprice;
    task.requestedBy = model.requested_by;
    task.datescheduled = model.datescheduled;
    task.next_available = model.next_available;
    task.index_staff_qty = model.index_staff_qty;
    task.hide_site_notes = model.hide_site_notes;
    task.hide_spec_notes = model.hide_spec_notes;
    task.description = model.service_description;
    task.endDate = model.endDate instanceof DateTime ? model.endDate.toJSDate() : new Date(model.endDate);
    task.startDate = model.startDate instanceof DateTime ? model.startDate.toJSDate() : new Date(model.startDate);
    task.plot_description = model.plot_description;
    task.text = ![CallOffType.Snag, CallOffType.Extra, CallOffType.SnagExtra].includes(model.typeid)
      ? `${model.text}\n${model.sitetext}`
      : model.text;
    task.start_time = model.start_time;
    task.ftc_datescheduled = model.ftc_datescheduled;
    task.ftc_duration = model.ftc_duration;
    task.ftc_start_time = model.ftc_start_time;
    task.isGhost = model.ftc_staffid > 0 && model.staffid === 0;
    return task;
  }

  mapTaskModelToCallOffDto(task: tasksModel): CalloffDto {
    const model = new CalloffDto();
    model.id = task.id;
    model.callref = task.callRef;
    model.created_by = task.createdBy;
    model.index_staff_qty = task.indexStaffQty;

    const baseStartHour = 8;
    const startDateTime = DateTime.fromISO(task.dateScheduled);
    const hoursDifference = startDateTime.hour - baseStartHour;
    const minutesDifference = startDateTime.minute;

    if (task.isCancellation) model.ftc_staffid = task.staffId;
    else model.staffid = task.staffId;

    model.status = task.status;
    model.duration = task.duration;
    model.datescheduled = DateTime.fromISO(task.dateScheduled);
    model.start_time = hoursDifference * 6 + Math.floor(minutesDifference / 10);

    return model;
  }

  //---------------------------------------------------------------------------------------------------------------------------
  onCallOffSearch(callRef: number, scheduler: DxSchedulerComponent, cdr: ChangeDetectorRef): void {
    this.isAppointmentFeched = false;

    const appointment = this.appointmentsData.find((x) => x.callref === callRef);
    if (appointment) {
      this.handleExistingAppointment(callRef, cdr, appointment, scheduler);
      return;
    }

    this.fetchCallOffByReference(callRef, cdr, scheduler);
  }

  private handleExistingAppointment(
    callRef: number,
    cdr: ChangeDetectorRef,
    appointment: Appointment,
    scheduler: DxSchedulerComponent,
  ): void {
    this.onCurrentDateChange(appointment.startDate, cdr, scheduler, callRef);
  }

  private fetchCallOffByReference(callRef: number, cdr: ChangeDetectorRef, scheduler: DxSchedulerComponent): void {
    this._schedulerQuery
      .getCallOffByReference(callRef)
      .pipe(
        finalize(() => {
          this.ngZone.run(() => {
            this.isAppointmentFeched = true;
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
    this.onCurrentDateChange(this.currentDate, cdr, scheduler);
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
      },
      {
        title: 'Cancellation Call-Offs',
        tasks: accordionDataUpdate.filterCancellationTasks,
      },
    ];
  }

  getApplicators() {
    this._schedulerQuery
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

  onCurrentDateChange(
    newDate: Date,
    cdr: ChangeDetectorRef,
    scheduler: DxSchedulerComponent,
    callRef: number = 0,
  ): void {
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

    this.getTasksByDateRange(startDateISO, endDateISO, callRef, cdr, scheduler);
  }

  getTasksByDateRange(
    startDate: string,
    endDate: string,
    callRef: number,
    cdr: ChangeDetectorRef,
    scheduler: DxSchedulerComponent,
  ): void {
    this.fetchTasksAndCustomers(startDate, endDate, callRef, scheduler)
      .pipe(take(1))
      .subscribe({
        next: () => {
          cdr.detectChanges();
          this.isAppointmentFeched = true;
        },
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
        const cellDuration = this.getCellDuration();
        const startDayHour = this.getStartDayHour();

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

  getCellDuration(): number {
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

    const updatedEndDate = this.calculateEndDate(taskEndDate, updatedStartDate, taskStartDate, slotEndDate);
    task.endDate = updatedEndDate.toISOString();

    const result = this.adjustTaskToAvailablePeriod(
      slotDetails.startDate,
      task,
      slotDetails.ownerId,
      slotDetails.endDate,
    );

    if (result.isTaskOverlapping) {
      this.getTasks();
      this.isAppointmentFeched = true;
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

    const updatedEndDate = this.calculateEndDate(callOffEndDate, updatedStartDate, callOffStartDate, slotEndDate);
    callOff.endDate = updatedEndDate;

    const result = this.adjustAppointmentToAvailablePeriod(
      slotDetails.startDate,
      callOff,
      slotDetails.ownerId,
      slotDetails.endDate,
    );

    if (result.isTaskOverlapping) {
      this.getTasks();
      this.isAppointmentFeched = true;
      this.showErrorMessage('calloff overlaps with existing calloffs. Please adjust the task.');
      return;
    }

    this.updateCallOff(callOff);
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
    const model = this.mapTaskModelToCallOffDto(task);

    this._schedulerCommand
      .createNewCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFeched = true)),
      )
      .subscribe({
        next: (res) => {
          this.getTasks();
          const appointment = this.mapAppointmentToCalloff(res);
          this.onNewAppointmentAdded(appointment);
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
    const model = this.mapAppointmentModelToCallOffDtoModel(updatedModel);

    this._schedulerCommand
      .updateSnagCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFeched = true)),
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

  private tooltipElement: HTMLElement | null = null;
  lastStartDate: Date | null = null;
  lastEndDate: Date | null = null;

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
        // Handle forward drag (positive minutesToAdd)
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
  activeLines: HTMLElement[] = [];
  appointmentElements: HTMLElement[] = [];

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
    const model = this.mapAppointmentModelToCallOffDtoModel(appointment);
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
        finalize(() => (this.isAppointmentFeched = true)),
      )
      .subscribe({
        error: (err) => {
          console.error(err.message);
          if (index !== -1) this.appointmentsData[index] = { ...originalAppointment };
          e.cancel = true;
        },
      });
  }

  printPopupAsPDF(callOffId: number, callRef: number) {
    this.isAppointmentFeched = false;
    this._schedulerQuery
      .exportCallOffToPdf(callOffId)
      .pipe(
        take(1),
        finalize(() => (this.isAppointmentFeched = true)),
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
          this.showErrorMessage(`Error generating PDF: ${err.message}`);
        },
      });
  }
}
