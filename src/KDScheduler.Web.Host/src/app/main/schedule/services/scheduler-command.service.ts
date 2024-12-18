import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, map, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { CalloffModel } from '../models/calloff-model';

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

  deleteCalloff(calloffId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}Calloff/Delete?Id=${calloffId}`);
  }

  getCallOffForEdit(Id: number): Observable<CreateOrEditCalloffModel> {
    return this.http.get<CreateOrEditCalloffModel>(`${this.apiUrl}Calloff/GetCallOffForEdit?Id=${Id}`);
  }

  createNewCallOff(payload: CreateOrEditCalloffDto): Observable<CalloffModel> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<CalloffModel>(`${this.apiUrl}Calloff/CreateNewCallOff`, payload, { headers }).pipe(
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
}
