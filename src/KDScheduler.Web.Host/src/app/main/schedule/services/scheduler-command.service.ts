import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'environments/environment';
import { CalloffModel } from '../models/calloff-model';
import { CreateOrEditCalloffModel } from '../models/CreateOrEdit-calloff-model';
import { Observable } from 'rxjs';

@Injectable()
export class schedulerCommandService {
  private apiUrl = environment.api.url;
  constructor(private http: HttpClient) {}

  CreateOrEditCalloff(payload: CalloffModel) {
    return this.http.post(`${this.apiUrl}Calloff/CreateOrEdit`, payload);
  }

  deleteCalloff(model: CreateOrEditCalloffModel) {
    return this.http.post(`${this.apiUrl}Calloff/Delete`, model);
  }

  getCallOffForEdit(Id: number): Observable<CreateOrEditCalloffModel> {
    return this.http.get<CreateOrEditCalloffModel>(`${this.apiUrl}Calloff/CallOff/GetCallOffForEdit?calloffId=${Id}`);
  }
}
