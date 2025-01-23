import { ChangeDetectorRef, Injectable, ViewChild } from '@angular/core';
import { CallOffStatus } from '../Enums/call-off-status';
import { CallOffType } from '../Enums/call-off-type';
import { StatusClassesWithGradient, StatusClassesWithoutGradient } from '../Enums/status-classes';
import { customerListModel, Resource } from '../models/applicator-model';
import { tasksModel, Task, AccordionDataUpdate } from '../models/tasks-model';
import { DateTime } from 'luxon';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { Appointment, appointmentUpdateModel } from '../models/calloff-model';
import { MessagesTypes } from '../Enums/dev-extreeme-meesages';
import { schedulerCommandService } from './scheduler-command.service';
import { schedulerQueryService } from './scheduler-query.service';
import { BehaviorSubject, forkJoin, Observable, switchMap, take, tap } from 'rxjs';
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

  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
  ) {}
  schedulerViews = [
    {
      name: 'Week View',
      type: 'timelineWeek',
      startDayHour: 8,
      endDayHour: 18,
      cellDuration: 10,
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

  onRefreshEvent(cdr: ChangeDetectorRef, scheduler: DxSchedulerComponent) {
    this.onCurrentDateChange(this.currentDate, cdr, scheduler);
    this.getTasks();
    this.getApplicators();
  }

  getTasks() {
    forkJoin({
      outstandingTasks: this._schedulerQuery.getOutstandingCallOffs().pipe(take(1)),
      cancellationTasks: this._schedulerQuery.getCancellationCallOffs().pipe(take(1)),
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
      tap((tasks) => {
        this.appointmentsData = [...tasks];
        if (callRef > 0) {
          const task = tasks.find((task) => task.callref === +callRef);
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
    schedulerInstance.option('onContentReady', () => {
      const appointmentElement = document.querySelector(
        `.dx-scheduler-appointment[data-callref="${this.highlightedCallOff.callref}"]`,
      );
      if (appointmentElement) {
        const element = appointmentElement as HTMLElement;
        element.style.boxShadow = '0 0 10px rgba(0, 0, 255, 0.8)';
        element.style.border = '2px solid blue';
        const groupIndex = this.applicators.findIndex((x) => x.id === this.highlightedCallOff.ownerId[0]);
        schedulerInstance.scrollTo(this.highlightedCallOff.startDate, { group: groupIndex }, false);
        element.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        setTimeout(() => {
          element.style.boxShadow = '';
          element.style.border = '';
        }, 3000);
      }
    });
  }

  findTaskDataById(taskId: number) {
    return this.outStandingTasksForPopup.find((x) => x.id === taskId) || this.cancellTasks.find((x) => x.id === taskId);
  }
  //---------------------------------------------------------------------------------
  focusOnCallOff(callRef: number) {
    const appointmentElements = document.querySelectorAll(`[data-callref="${callRef}"]`);

    appointmentElements.forEach((element) => {
      const animationCycle = () => {
        element.classList.add(
          'shadow-lg',
          'transition-transform',
          'duration-500',
          'translate-x-0',
          'translate-y-0',
          'border-4',
          'border-dashed',
          'ring',
          'ring-blue-300',
        );

        setTimeout(() => {
          element.classList.remove('translate-x-4', 'translate-y-2');
          element.classList.add('translate-x-0', 'translate-y-0');

          setTimeout(() => {
            element.classList.remove(
              'shadow-lg',
              'transition-transform',
              'duration-500',
              'translate-x-0',
              'translate-y-0',
              'border-4',
              'border-dashed',
              'ring',
              'ring-blue-300',
            );
          }, 500);
        }, 500);
      };

      animationCycle();
      setTimeout(animationCycle, 700);
    });
  }
  activeLines: HTMLElement[] = [];
  appointmentElements: HTMLElement[] = [];
  initialPositions = new WeakMap<HTMLElement, { top: number; left: number }>();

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

  updateLines() {
    this.clearLines();

    const sortedElements = this.appointmentElements
      .map((el) => ({ element: el, rect: el.getBoundingClientRect() }))
      .sort((a, b) => a.rect.top - b.rect.top);

    const fragment = document.createDocumentFragment();

    for (let i = 0; i < sortedElements.length - 1; i++) {
      const startEl = sortedElements[i].element;
      const endEl = sortedElements[i + 1].element;

      if (!this.initialPositions.has(startEl) || !this.initialPositions.has(endEl)) continue;

      const line = this.drawLineBetweenElements(startEl, endEl);
      fragment.appendChild(line);
      this.activeLines.push(line);
    }

    document.body.appendChild(fragment);
  }

  clearLines() {
    this.activeLines.forEach((line) => line.remove());
    this.activeLines = [];
  }

  throttledUpdateLines = throttle(() => this.updateLines(), 50);
}
