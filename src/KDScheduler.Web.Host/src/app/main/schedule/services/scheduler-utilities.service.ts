import { Injectable } from '@angular/core';
import { CallOffStatus } from '../Enums/call-off-status';
import { CallOffType } from '../Enums/call-off-type';
import { StatusClasses } from '../Enums/status-classes';
import { Resource } from '../models/applicator-model';
import { tasksModel, Task } from '../models/tasks-model';
import { DateTime } from 'luxon';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { Appointment, appointmentUpdateModel } from '../models/calloff-model';

@Injectable({
  providedIn: 'root',
})
export class SchedulerUtilitiesService {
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

  getStatusColor(status: number, typeId?: number, index_staff_qty?: number, isCustomerPopup = false): string {
    const baseClass = this.getBaseStatusClass(status, typeId, isCustomerPopup);
    const borderClass = index_staff_qty && index_staff_qty > 1 ? '!border !border-red-600' : '';
    return `${baseClass} ${borderClass}`.trim();
  }

  private getBaseStatusClass(status: number, typeId?: number, isCustomerPopup?: boolean): string {
    switch (status) {
      case 5:
        return StatusClasses.Default;

      case CallOffStatus.Assigned:
        return this.getAssignedStatusClass(typeId, isCustomerPopup);

      case CallOffStatus.Completed:
        return this.getCompletedStatusClass(typeId);

      case CallOffStatus.PartComplete:
        return StatusClasses.PartComplete;

      case CallOffStatus.PartAssigned:
        return this.getPartAssignedStatusClass(typeId);

      case CallOffStatus.Confirmed:
        return this.getConfirmedStatusClass(typeId);

      case CallOffStatus.UnAssigned:
        return StatusClasses.UnAssigned;
      default:
        return StatusClasses.Default;
    }
  }

  private getAssignedStatusClass(typeId?: number, isCustomerPopup?: boolean): string {
    const statusClassMap: Record<number, string> = {
      [CallOffType.UnAvailable]: StatusClasses.Unavailable,
      [CallOffType.SiteVisit]: isCustomerPopup ? StatusClasses.Assigned : StatusClasses.MeetingCosmetic,
      [CallOffType.Snag]: StatusClasses.AssignedSnag,
      [CallOffType.SnagExtra]: StatusClasses.AssignedSnag,
      [CallOffType.Extra]: StatusClasses.AssignedSnag,
      [CallOffType.Meeting]: isCustomerPopup ? StatusClasses.Assigned : StatusClasses.Meeting,
      [CallOffType.InOffice]: StatusClasses.InOffice,
    };

    return statusClassMap[typeId ?? -1] ?? StatusClasses.Assigned;
  }

  private getCompletedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: StatusClasses.CompleteSnag,
      [CallOffType.SnagExtra]: StatusClasses.CompleteSnag,
      [CallOffType.Extra]: StatusClasses.CompleteSnag,
      [CallOffType.Meeting]: StatusClasses.MeetingCosmetic,
      [CallOffType.SickAndHoliday]: StatusClasses.SickAndHoliday,
    };

    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.Completed;
  }

  private getConfirmedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: StatusClasses.confirmedSnag,
      [CallOffType.SnagExtra]: StatusClasses.confirmedSnag,
      [CallOffType.Extra]: StatusClasses.confirmedSnag,
      [CallOffType.Meeting]: StatusClasses.Meeting,
    };

    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.confirmed;
  }

  private getPartAssignedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.SiteVisit]: StatusClasses.SiteVisit,
      [CallOffType.SnagExtra]: StatusClasses.SiteVisit,
      [CallOffType.SnagCallOff]: StatusClasses.SiteVisit,
      [CallOffType.Snag]: StatusClasses.UnAssigned,
      [CallOffType.UnAvailable]: StatusClasses.Unavailable,
    };
    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.Assigned;
  }

  //-----------------------------------------------------------------------------------------------------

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

  getTaskIcon(task: Task, currentTasks: tasksModel[]): string {
    const currentTask = currentTasks.find((x) => x.id === task.id);
    if (!currentTask) return '../../../assets/icons/screwdriver-svgrepo-com.svg';
    const taskTypeId = currentTask?.typeId;
    switch (taskTypeId) {
      case CallOffType.Meeting || CallOffType.SiteVisit:
        return '../../../assets/icons/employee-svgrepo-com.svg';

      default:
        return '../../../assets/icons/screwdriver-svgrepo-com.svg';
    }
  }

  isWeekend(date: Date | null): boolean {
    return date ? date.getDay() === 0 || date.getDay() === 6 : false;
  }

  parseDate(date: any): Date | null {
    if (!date || new Date(date).getFullYear() === 1900) {
      return null;
    }
    return new Date(date);
  }

  doDatesMatch(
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

  calculateAvailableTimeInSlot(
    slotStart: Date,
    slotEnd: Date,
    ownerId: number,
    appointmentsData: Appointment[],
  ): number {
    const appointmentsInSlot = appointmentsData.filter((appointment: Appointment) => {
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

  getSlotDetails(slotData: any): { startDate: Date; endDate: Date; ownerId: number } {
    return {
      startDate: slotData.startDate,
      endDate: slotData.endDate,
      ownerId: Array.isArray(slotData.ownerId) ? slotData.ownerId[0] : slotData.ownerId,
    };
  }

  isTaskExceedingAvailableTime(
    taskDurationMinutes: number,
    appointmentsData: Appointment[],
    slotDetails: { startDate: Date; endDate: Date; ownerId: number },
  ): boolean {
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(
      slotDetails.startDate,
      slotDetails.endDate,
      slotDetails.ownerId,
      appointmentsData,
    );
    return taskDurationMinutes > availableTimeInSlot;
  }

  adjustTaskDatesIfNecessary(
    task: tasksModel,
    slotDetails: { startDate: Date; endDate: Date; ownerId: number },
    appointmentsData: Appointment[],
  ): { startDateTime: Date; endDateTime: Date } {
    const availableTimeInSlot = this.calculateAvailableTimeInSlot(
      slotDetails.startDate,
      slotDetails.endDate,
      slotDetails.ownerId,
      appointmentsData,
    );

    let { startDateTime, endDateTime } = this.calculateTaskDates(task, slotDetails.startDate);

    if (availableTimeInSlot < 600) {
      startDateTime = new Date(slotDetails.startDate);
      endDateTime = new Date(slotDetails.startDate.getTime() + availableTimeInSlot * 60 * 1000);
    }

    return { startDateTime, endDateTime };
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

  mapCalloffToAppointment(task: Appointment): CalloffDto {
    const model = new CalloffDto();
    model.id = task.id;
    model.am = task.am;
    model.colours = task.colors;
    model.notes = task.notes;
    model.status = task.status;
    model.siteid = task.siteid;
    model.typeid = task.typeId;
    model.callref = task.callref;
    model.duration = task.duration;
    model.sitetext = task.sitetext;
    model.staffid = task.ownerId[0];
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

    return model;
  }

  mapAppointmentToCalloff(model: CalloffDto): Appointment {
    const task = new Appointment();
    task.id = model.id;
    task.am = model.am;
    task.colors = model.colours;
    task.notes = model.notes;
    task.status = model.status;
    task.siteid = model.siteid;
    task.typeId = model.typeid;
    task.callref = model.callref;
    task.duration = model.duration;
    task.sitetext = model.sitetext;
    task.ownerId = [model.staffid];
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

    return task;
  }

  mapTaskModelToCallOffDto(task: tasksModel): CalloffDto {
    const model = new CalloffDto();
    model.id = task.id;
    model.status = task.status;
    model.callref = task.callRef;
    model.staffid = task.staffId;
    model.duration = task.duration;
    model.created_by = task.createdBy;
    model.start_time = task.startTime;
    model.index_staff_qty = task.indexStaffQty;
    model.endDate = DateTime.fromISO(task.endDate);
    model.datescheduled = DateTime.fromISO(task.dateScheduled);
    return model;
  }
  //---------------------------------------------------------------------------------------------------------------------------
}
