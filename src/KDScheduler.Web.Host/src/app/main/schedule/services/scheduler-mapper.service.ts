import { Injectable } from '@angular/core';
import { DateTime } from 'luxon';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { CallOffType } from '../Enums/call-off-type';
import { Appointment, appointmentUpdateModel, CalloffModel } from '../models/calloff-model';
import { tasksModel } from '../models/tasks-model';

@Injectable({
  providedIn: 'root',
})
export class SchedulerMapperService {
  constructor() {}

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
    model.datescheduled = DateTime.fromJSDate(task.startDate);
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

  mapAppointmentToCallOff(model: CalloffDto): Appointment {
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

  mapCallOffModelToAppointment(tasks: CalloffModel[]): Appointment[] {
    return tasks.map((task) => ({
      id: task.id,
      am: task.am,
      notes: task.notes,
      status: task.status,
      siteId: task.siteid,
      colors: task.colours,
      typeId: task.typeid,
      callref: task.callref,
      sitetext: task.sitetext,
      duration: task.duration,
      job_notes: task.job_notes,
      createdBy: task.created_by,
      ftcStatus: task.ftc_status,
      note_count: task.note_count,
      notesprice: task.notesprice,
      totalprice: task.totalprice,
      start_time: task.start_time,
      requestedBy: task.requested_by,
      endDate: new Date(task.endDate),
      startDate: new Date(task.startDate),
      next_available: task.next_available,
      index_staff_qty: task.index_staff_qty,
      hide_site_notes: task.hide_site_notes,
      hide_spec_notes: task.hide_spec_notes,
      address: task.address,
      postalCode: task.postalCode,
      isGhost: task.isGhost,
      ftc_status: task.ftc_status,
      ftc_staffid: task.ftc_staffid,
      ftc_duration: task.ftc_duration,
      text: this.formatTaskText(task),
      ftc_start_time: task.ftc_start_time,
      description: task.service_description,
      ftc_datescheduled: task.ftc_datescheduled,
      plot_description: task.plot_description.trim(),
      datescheduled: DateTime.fromISO(task.datescheduled),
      ownerId: !task.isGhost ? [task.staffid] : [task.ftc_staffid],
    }));
  }

  private formatTaskText(task: any): string {
    const isSpecialType = [CallOffType.Snag, CallOffType.Extra, CallOffType.SnagExtra].includes(task.typeid);
    return isSpecialType ? task.text : `${task.text}\n${task.sitetext}`;
  }
}
