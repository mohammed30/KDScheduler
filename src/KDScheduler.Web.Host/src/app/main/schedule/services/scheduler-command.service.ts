import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { Appointment, appointmentUpdateModel } from '../models/calloff-model';
import notify from 'devextreme/ui/notify';
import { CompleteParams, UpdateCallOffParameters } from '../models/selected-service-dto';
import { tasksModel } from '../models/tasks-model';
import { MessagesTypes as MessageType } from '../Enums/dev-extreeme-meesages';
import { CallOffType } from '../Enums/call-off-type';
import { DateTime } from 'luxon';

@Injectable()
export class schedulerCommandService {
  private apiUrl: string;
  private http: HttpClient;
  constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
    this.http = http;
    this.apiUrl = baseUrl ? `${baseUrl}/api/services/app/` : '';
  }

  CreateOrEditCalloff(payload: CreateOrEditCalloffModel): Observable<any> {
    return this.http.post(`${this.apiUrl}Calloff/CreateOrEdit`, payload);
  }

  deleteCalloff(calloffId: number, callRef: number, isRemove: boolean, isSingle: boolean): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}Calloff/Delete?Id=${calloffId}&isRemove=${isRemove}&isSingle=${isSingle}&callRef=${callRef}`,
    );
  }

  getCallOffForEdit(Id: number): Observable<CreateOrEditCalloffModel> {
    return this.http.get<CreateOrEditCalloffModel>(`${this.apiUrl}Calloff/GetCallOffForEdit?Id=${Id}`);
  }

  createNewCallOff(payload: CalloffDto): Observable<CalloffDto> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<any>(`${this.apiUrl}Calloff/CreateNewCallOff`, payload, { headers }).pipe(
      map((res: any) => res.result),
      catchError((error: any) => {
        const errorMessage = this.getErrorMessage(error);
        return throwError(() => new Error(errorMessage));
      }),
    );
  }

  checkConflictBeforeInsert(payload: CreateOrEditCalloffDto): Observable<string> {
    return this.http.post<string>(`${this.apiUrl}Calloff/CheckConflictBeforeInsert`, payload).pipe(
      map((res: any) => res.result),
      catchError((error: any) => {
        const errorMessage = this.getErrorMessage(error);
        return throwError(() => new Error(errorMessage));
      }),
    );
  }

  private getErrorMessage(error: any): string {
    if (error.error?.message) {
      return error.error.message;
    }
    if (error.message) {
      return error.message;
    }
    return 'An unexpected error occurred.';
  }

  addNewNoteToCalloff(CallRef: number, note: string, important: boolean): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http
      .post(
        `${this.apiUrl}Site_notes/AddNewNote?CallRef=${CallRef}&note=${encodeURIComponent(note)}&important=${important}`,
        {
          headers,
        },
      )
      .pipe(
        map((res: any) => {
          return res.result;
        }),
      );
  }

  updateSiteNote(noteId: number, note: string, important: boolean): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const params = new HttpParams()
      .set('noteId', noteId.toString())
      .set('note', note)
      .set('important', important.toString());

    return this.http
      .put(`${this.apiUrl}Site_notes/UpdateSiteNote`, null, { headers, params })
      .pipe(map((res: any) => res.result));
  }

  deleteSiteNoteById(noteId: number, callRef: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}Site_notes/DeleteSiteNote?noteId=${noteId}&callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  updateCallOffSchedule(payload: CalloffDto): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateCallOffSchedule`;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, payload, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off schedule:', error);
        return throwError(() => new Error('Failed to update call-off schedule.'));
      }),
    );
  }

  updateSnagCallOff(payload: CalloffDto): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateSnagAndMeetingCallOff`;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, payload, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off Snag:', error);
        return throwError(() => new Error('Failed to update call-off Snag.'));
      }),
    );
  }

  UpdateCallOffStatus(completeParams: CompleteParams): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateCallOffStatus`;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, completeParams, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off status:', error);
        return throwError(() => new Error('Failed to update call-off status.'));
      }),
    );
  }

  UpdateCallOff(completeParams: UpdateCallOffParameters): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateCallOff`;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, completeParams, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off status:', error);
        return throwError(() => new Error('Failed to update call-off status.'));
      }),
    );
  }

  reinstateCallOff(callRef: number, siteId: number, servicesDeletedIds: number[]): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const params = new HttpParams().set('callRef', callRef.toString()).set('siteId', siteId.toString());

    return this.http
      .post(`${this.apiUrl}Calloff/ReinstateCallOff`, servicesDeletedIds, { headers, params })
      .pipe(map((res: any) => res.result));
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
      ? `${model.text.split('\n')[0]}`
      : model.text;

    const baseStartHour = 8;

    if (model.start_time !== undefined && model.start_time !== null) {
      const startHours = baseStartHour + Math.floor(model.start_time / 6);
      const startMinutes = (model.start_time % 6) * 10;
      task.startDate.setHours(startHours, startMinutes);
    }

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

  ShowMessage(message: string, messageType: MessageType): void {
    notify({
      message: message,
      type: messageType,
      displayTime: 5000,
      position: {
        my: 'center top',
        at: 'center top',
      },
      animation: {
        show: {
          type: 'fade',
          duration: 400,
          from: 0,
          to: 1,
        },
        hide: { type: 'fade', duration: 40, to: 0 },
      },
    });
  }
}
