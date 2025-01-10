import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { Appointment, appointmentUpdateModel, CalloffModel } from '../models/calloff-model';
import notify from 'devextreme/ui/notify';
import { CompleteParams, SelectedServiceDto } from '../models/selected-service-dto';
import { tasksModel } from '../models/tasks-model';
import { MessagesTypes } from '../Enums/dev-extreeme-meesages';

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
  createNewSnag(payload: CalloffDto): Observable<CalloffDto> {
    const url = `${this.apiUrl}Calloff/CreateNewCallOff`;
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
  
    return this.http.post<CalloffDto>(url, payload, { headers }).pipe(
      map((res: any) => res.result),
      catchError((error: any) => {
        const errorMessage = this.getErrorMessage(error);
        console.error('Error creating new snag:', error);
        return throwError(() => new Error(errorMessage));
      })
    );
  }
  createNewCallOff(payload: CreateOrEditCalloffDto): Observable<CalloffDto> {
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

  showMessageInPopup(message: string, messageType: MessagesTypes): void {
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

  updateSnagCallOff(payload: CalloffDto): Observable<any> {
    debugger;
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

  createAppointmentFromData(data: tasksModel): Appointment {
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
      otherPrice: 0,
      am: appointmentData.am,
      staffId: appointmentData.ownerId[0],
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
}
