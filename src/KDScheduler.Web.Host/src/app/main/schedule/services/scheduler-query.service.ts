import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from 'environments/environment';
import { applicatorModel, Resource } from '../models/applicator-model';
import { Appointment, CalloffModel } from '../models/calloff-model';
import { tasksModel } from '../models/tasks-model';
import { CustomerDataModel } from '../CustomerSummaryPopup/customer-data-model';

@Injectable()
export class schedulerQueryService {
  private apiUrl = environment.api.url;
  constructor(private http: HttpClient) {}

  getOutstandingCallOffs(): Observable<tasksModel[]> {
    return this.http
      .get<tasksModel[]>(`${this.apiUrl}Calloff/GetOutstandingCallOffs`)
      .pipe(map((res: any) => res.result));
  }

  getCancellationCallOffs(): Observable<tasksModel[]> {
    return this.http
      .get<tasksModel[]>(`${this.apiUrl}Calloff/GetCancellationCallOffs`)
      .pipe(map((res: any) => res.result));
  }

  getTasksByDateRange(startDate: string, endDate: string, currentView: string): Observable<Appointment[]> {
    return this.http
      .get<
        any[]
      >(`${this.apiUrl}Calloff/GetAllCalloffsByDateRange?startDate=${startDate}&endDate=${endDate}&currentView=${currentView}`)
      .pipe(
        map((res: any) => {
          const result = res.result as CalloffModel[];

          return result.map((task) => ({
            id: task.id,
            text: task.text,
            notes: task.notes,
            status: task.status,
            siteid: task.siteid,
            sitetext: task.sitetext,
            ownerId: [task.staffid],
            note_count: task.note_count,
            endDate: new Date(task.endDate),
            startDate: new Date(task.startDate),
          }));
        }),
      );
  }

  getApplicators(): Observable<Resource[]> {
    return this.http.get<any[]>(`${this.apiUrl}Staff/GetApplicators`).pipe(
      map((res: any) => {
        const result = res.result as applicatorModel[];
        return result.map((applicator) => ({
          id: applicator.id,
          text: applicator.fullname,
        }));
      }),
    );
  }

  getCallOffForEdit(id: number): Observable<CalloffModel> {
    return this.http
      .get<tasksModel>(`${this.apiUrl}Calloff/GetCalloffForEdit/${id}`)
      .pipe(map((res: any) => res.result));
  }

  fetchCustomerData(siteId: number, startDate: string, endDate: string): Observable<CustomerDataModel[]> {
    return this.http
      .get<
        any[]
      >(`${this.apiUrl}Calloff/GetCallOffsByDateRangeAndCustomer?startDate=${startDate}&endDate=${endDate}&siteId=${siteId}`)
      .pipe(
        map((res: any) => {
          const result = res.result as CalloffModel[];
          return result.map((task) => ({
            callRef: task.callref,
            siteName: task.siteName?.trim(),
            totalPrice: task.totalprice,
            dateScheduled: new Date(task.datescheduled),
            staff: task.staff?.trim(),
            status: this.getStatuses(task.status),
            typeid: this.getType(task.typeid),
          }));
        }),
      );
  }

  getStatuses(stause: number): string {
    switch (stause) {
      case 10:
        return 'Completed';
      case 9:
        return 'Part Complete';
      case 30:
        return 'Cancelled';
      default:
        return stause.toString();
    }
  }

  getType(typeId: number): string {
    switch (typeId) {
      case 0:
        return 'Call Off';
      case 1:
        return 'Snag';
      case 2:
        return 'Site Visit';
      case 5:
        return 'Meeting';
      default:
        return typeId.toString();
    }
  }
}
