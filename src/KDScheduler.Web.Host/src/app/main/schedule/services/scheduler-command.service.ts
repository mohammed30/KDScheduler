import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { CalloffModel } from '../models/calloff-model';
import notify from 'devextreme/ui/notify';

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

  deleteCalloff(calloffId: number, isRemove: boolean): Observable<any> {
    return this.http.delete(`${this.apiUrl}Calloff/Delete?Id=${calloffId}&isRemove=${isRemove}`);
  }

  getCallOffForEdit(Id: number): Observable<CreateOrEditCalloffModel> {
    return this.http.get<CreateOrEditCalloffModel>(`${this.apiUrl}Calloff/GetCallOffForEdit?Id=${Id}`);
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

  showMessageInPopup(message: string, isError = false, isInfo = false): void {
    const messageType = isError ? 'error' : isInfo ? 'info' : 'success';

    notify({
      message: message,
      type: messageType,
      displayTime: 3000,
      position: {
        my: 'center top',
        at: 'center top',
      },
    });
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

  UpdateCallOffStatus(newStatus: number, callRef: number, dateComplete: Date | null = null): Observable<any> {
    let url = `${this.apiUrl}Calloff/UpdateCallOffStatus?newStatus=${newStatus}&callRef=${callRef}`;

    if (dateComplete) {
      url += `&dateComplete=${dateComplete.toISOString()}`;
    }

    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, {}, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off status:', error);
        return throwError(() => new Error('Failed to update call-off status.'));
      }),
    );
  }
}
