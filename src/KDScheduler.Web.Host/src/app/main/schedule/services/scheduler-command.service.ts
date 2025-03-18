import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import notify from 'devextreme/ui/notify';
import { CompleteParams, UpdateCallOffParameters } from '../models/selected-service-dto';
import { MessagesTypes as MessageType } from '../Enums/dev-extreeme-meesages';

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
    return this.http.post<any>(`${this.apiUrl}Calloff/CreateNewCallOffe`, payload, { headers }).pipe(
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

  addNewNoteToCallOff(
    callRef: number,
    note: string,
    important: boolean,
    expireDate: Date | undefined = undefined,
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const payload = {
      callRef: callRef,
      note: note,
      important: important,
      expireDate: expireDate ? expireDate.toISOString() : null,
    };

    return this.http
      .post(`${this.apiUrl}Site_notes/AddNewNote`, payload, { headers })
      .pipe(map((res: any) => res.result));
  }

  addNewNoteToSite(siteId: number, note: string, important: boolean): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http
      .post(
        `${this.apiUrl}Site_notes/AddNewSiteNote?siteId=${siteId}&note=${encodeURIComponent(note)}&important=${important}`,
        {
          headers,
        },
      )
      .pipe(map((res: any) => res.result));
  }

  updateSiteNote(
    noteId: number,
    note: string,
    important: boolean,
    expireDate: Date | undefined = undefined,
  ): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    const payload = {
      noteId: noteId,
      note: note,
      important: important,
      expireDate: expireDate ? expireDate.toISOString() : null,
    };

    return this.http
      .put(`${this.apiUrl}Site_notes/UpdateSiteNote`, payload, { headers })
      .pipe(map((res: any) => res.result));
  }

  deleteSiteNoteById(noteId: number, callRef: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}Site_notes/DeleteSiteNote?noteId=${noteId}&callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  deleteSiteNote(noteId: number, siteId: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}Site_notes/DeleteNote?noteId=${noteId}&siteId=${siteId}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  updateSnagCallOff(payload: CalloffDto, originalCallOffId: number = 0): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateSnagAndMeetingCallOff?originalCallOffId=${originalCallOffId}`;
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

  resizeCallOff(payload: CalloffDto): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateCallOffResizing`;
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

  UpdateCallOffStartTimeAndStaff(payload: CalloffDto): Observable<any> {
    const url = `${this.apiUrl}Calloff/UpdateCallOffStartTimeAndStaff`;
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

  updateCallOffDragAndDrop(model: CalloffDto): Observable<CalloffDto> {
    const url = `${this.apiUrl}Calloff/UpdateCallOffDragAndDrop`;
    const httpOptions = {
      headers: new HttpHeaders({
        'Content-Type': 'application/json',
      }),
    };

    return this.http.put<any>(url, model, httpOptions).pipe(
      catchError((error: any) => {
        console.error('Error updating call-off Snag:', error);
        return throwError(() => new Error('Failed to update call-off Snag.'));
      }),
    );
  }

  removeGhostFromCalendar(callRef: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}Calloff/RemoveGhostFromCalendar?callRef=${callRef}`);
  }

  removeSnag(snagId: number, originalCallOffId: number): Observable<any> {
    return this.http.delete(
      `${this.apiUrl}Calloff/RemoveSnagsFromCallOffSnags?snagId=${snagId}&originalId=${originalCallOffId}`,
    );
  }

  //------------------------------------------------------------------------------------------------
  ShowMessage(message: string, messageType: MessageType): void {
    notify({
      message: message,
      type: messageType,
      displayTime: 10000,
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
