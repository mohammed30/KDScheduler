import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'environments/environment';
import { CalloffModel } from '../models/calloff-model';

@Injectable()
export class schedulerCommandService {
  private apiUrl = environment.api.url;
  constructor(private http: HttpClient) {}

  CreateOrEditCalloff(payload: CalloffModel) {
    return this.http.post(`${this.apiUrl}Calloff/CreateOrEdit`, payload);
  }

  deleteCalloff(id: number) {
    return this.http.delete(`${this.apiUrl}Calloff/Delete/${id}`);
  }
}
