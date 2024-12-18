import { Inject, Injectable, Optional } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { catchError, Observable, throwError } from 'rxjs';
import { API_BASE_URL, CalloffDto, CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';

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

  deleteCalloff(model: CreateOrEditCalloffModel): Observable<any> {
    return this.http.post(`${this.apiUrl}Calloff/Delete`, model);
  }

  getCallOffForEdit(Id: number): Observable<CreateOrEditCalloffModel> {
    return this.http.get<CreateOrEditCalloffModel>(`${this.apiUrl}Calloff/GetCallOffForEdit?Id=${Id}`);
  }

  createNewCallOff(payload: CreateOrEditCalloffDto) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(`${this.apiUrl}Calloff/CreateOrEdit`, payload, { headers });
  }
}
