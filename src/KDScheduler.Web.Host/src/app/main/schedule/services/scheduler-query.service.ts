import { Inject, Injectable, Optional } from '@angular/core';
import { catchError, forkJoin, map, Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { applicatorModel, customerListModel, Resource } from '../models/applicator-model';
import { Appointment, CalloffModel } from '../models/calloff-model';
import { tasksModel } from '../models/tasks-model';
import { CustomerDataModel } from '@app/main/schedule/components/customer-summary-popup/customer-data-model';
import { ScheduleCustomerModel } from '../models/schedule-customer-model';
import { API_BASE_URL, AuditDto, CalloffDto, ColoursDto, StaffDto } from '@shared/service-proxies/service-proxies';
import { getDeletedTasksModel, PagedResult } from '../models/get-deleted-tasks-model';
import { OutStandingCallOffDto, VCalloffService } from '../models/vcall-off-service-model';
import { VSiteNotesModel } from '../models/vsite-notes-model';
import { CallOffService, SiteResult } from '../models/callOff-models-for-detail';
import { StatusClasses } from '../Enums/status-classes';
import { CallOffType } from '../Enums/call-off-type';
import { CallOffStatus } from '../Enums/call-off-status';
import { DateTime } from 'luxon';
import { AppointmentCondition } from '../Enums/appointment-condition';
import { VCalloffServiceDeleted } from '../models/vCall-off-plot-services-deleted';

@Injectable()
export class schedulerQueryService {
  private apiUrl: string;
  private http: HttpClient;
  constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
    this.http = http;
    this.apiUrl = baseUrl ? `${baseUrl}/api/services/app/` : '';
  }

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

  getTasksByDateRange(startDate: string, endDate: string): Observable<Appointment[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}Calloff/GetAllCalloffsByDateRange?start=${startDate}&endDate=${endDate}`)
      .pipe(
        map((res: any) => {
          const result = res.result as CalloffModel[];

          return result.map((task) => ({
            id: task.id,
            am: task.am,
            borderColor: '',
            siteId: task.siteid,
            colors: task.colours,
            notes: task.notes,
            status: task.status,
            siteid: task.siteid,
            typeId: task.typeid,
            callref: task.callref,
            sitetext: task.sitetext,
            ownerId: [task.staffid],
            duration: task.duration,
            createdBy: task.created_by,
            ftcStatus: task.ftc_status,
            totalprice: task.totalprice,
            job_notes: task.job_notes,
            note_count: task.note_count,
            notesprice: task.notesprice,
            requestedBy: task.requested_by,
            endDate: new Date(task.endDate),
            startDate: new Date(task.startDate),
            next_available: task.next_available,
            index_staff_qty: task.index_staff_qty,
            hide_site_notes: task.hide_site_notes,
            hide_spec_notes: task.hide_spec_notes,
            description: task.service_description,
            start_time: task.start_time,
            plot_description: task.plot_description.trim(),
            datescheduled: DateTime.fromISO(task.datescheduled),
            text: ![CallOffType.Snag, CallOffType.Extra, CallOffType.SnagExtra].includes(task.typeid)
              ? `${task.text}\n${task.sitetext}`
              : task.text,
          }));
        }),
      );
  }

  getCallOffByReference(callRef: number): Observable<CalloffModel> {
    return this.http.get<CalloffModel>(`${this.apiUrl}Calloff/GetCallOffByReference?callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  getCustomersByDateRange(startDate: string, endDate: string): Observable<customerListModel[]> {
    return this.http
      .get<any[]>(`${this.apiUrl}Calloff/GetCustomersByDateRange?startDate=${startDate}&endDate=${endDate}`)
      .pipe(
        map((res: any) => {
          const result = res.result as ScheduleCustomerModel[];
          return result.map((task) => ({
            text: task.company.trim(),
            id: task.customerId,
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
          wagetype: applicator.wagetype,
          applicatorId: applicator.applicator,
          color: this.getApplicatorColor(applicator.admin),
        }));
      }),
    );
  }

  getApplicatorColor(admin: number): string {
    switch (admin) {
      case 1:
        return '#DCC8C8';
      case 2:
        return '#C8DCC8';
      default:
        return '';
    }
  }

  getCallOffForEdit(id: number): Observable<CalloffModel> {
    return this.http
      .get<tasksModel>(`${this.apiUrl}Calloff/GetCalloffForEdit/${id}`)
      .pipe(map((res: any) => res.result));
  }

  fetchCustomerData(customerId: number, startDate: string, endDate: string): Observable<CustomerDataModel[]> {
    return this.http
      .get<
        any[]
      >(`${this.apiUrl}Calloff/GetCallOffsByDateRangeAndCustomer?startDate=${startDate}&endDate=${endDate}&customerId=${customerId}`)
      .pipe(
        map((res: any) => {
          const result = res.result as CalloffModel[];
          return result.map((task) => ({
            callRef: task.callref,
            siteName: task.siteName?.trim(),
            totalPrice: task.totalprice,
            dateScheduled: new Date(task.datescheduled),
            staff: task.staff?.trim(),
            status: this.getCallOfStatuse(task.status),
            typeid: task.typeid === CallOffType.Meeting ? task.plot_description : this.getType(task.typeid),
            TypeId: task.typeid,
            Status: task.status,
            index_staff_qty: task.index_staff_qty,
            plot_description: task.plot_description,
          }));
        }),
      );
  }

  getStatuses(stause: number): string {
    switch (stause) {
      case 0:
        return 'Deleted'.toUpperCase();
      case CallOffStatus.Completed:
        return 'Completed';
      case CallOffStatus.PartComplete:
        return 'Part Complete';
      case CallOffStatus.Assigned:
        return 'Assigned';
      default:
        return stause.toString();
    }
  }

  getCallOfStatuse(status: number): string {
    switch (status) {
      case CallOffStatus.UnAssigned:
        return 'UnAssigned';
      case CallOffStatus.Assigned:
        return 'Assigned';
      case CallOffStatus.Complete:
        return 'Complete';
      case CallOffStatus.PartAssigned:
        return 'Part Assigned';
      case CallOffStatus.Completed:
        return 'Completed';
      case CallOffStatus.PartComplete:
        return 'Part Complete';
      case CallOffStatus.Confirmed:
        return 'Confirmed';

      default:
        return status.toString();
    }
  }

  getType(typeId: number): string {
    switch (typeId) {
      case CallOffType.CallOff:
        return 'Call Off';
      case CallOffType.Snag:
        return 'Snag';
      case CallOffType.Extra:
        return 'Extra';
      case CallOffType.SiteVisit:
        return 'Site Visit';
      case CallOffType.SnagExtra:
        return 'Snag + Extra';
      case CallOffType.Meeting:
        return 'Meeting';
      case CallOffType.InOffice:
        return 'In Office';
      case CallOffType.SnagCallOff:
        return 'Snag CallOff';
      case CallOffType.UnAvailable:
        return 'UnAvailable';
      default:
        return typeId.toString();
    }
  }

  getStatusColor(status: number, typeId?: number, index_staff_qty?: number, isCustomerPopup = false): string {
    const baseClass = this.getBaseStatusClass(status, typeId, isCustomerPopup);
    const borderClass = index_staff_qty && index_staff_qty > 1 ? '!border !border-red-600' : '';
    return `${baseClass} ${borderClass}`.trim();
  }

  private getBaseStatusClass(status: number, typeId?: number, isCustomerPopup?: boolean): string {
    switch (status) {
      case 5:
        return StatusClasses.Default;

      case CallOffStatus.Assigned:
        return this.getAssignedStatusClass(typeId, isCustomerPopup);

      case CallOffStatus.Completed:
        return this.getCompletedStatusClass(typeId);

      case CallOffStatus.PartComplete:
        return StatusClasses.PartComplete;

      case CallOffStatus.PartAssigned:
        return this.getPartAssignedStatusClass(typeId);

      case CallOffStatus.Confirmed:
        return this.getConfirmedStatusClass(typeId);

      case CallOffStatus.UnAssigned:
        return StatusClasses.UnAssigned;
      default:
        return StatusClasses.Default;
    }
  }

  private getAssignedStatusClass(typeId?: number, isCustomerPopup?: boolean): string {
    const statusClassMap: Record<number, string> = {
      [CallOffType.UnAvailable]: StatusClasses.Unavailable,
      [CallOffType.SiteVisit]: isCustomerPopup ? StatusClasses.Assigned : StatusClasses.MeetingCosmetic,
      [CallOffType.Snag]: StatusClasses.AssignedSnag,
      [CallOffType.SnagExtra]: StatusClasses.AssignedSnag,
      [CallOffType.Extra]: StatusClasses.AssignedSnag,
      [CallOffType.Meeting]: isCustomerPopup ? StatusClasses.Assigned : StatusClasses.Meeting,
      [CallOffType.InOffice]: StatusClasses.InOffice,
    };

    return statusClassMap[typeId ?? -1] ?? StatusClasses.Assigned;
  }

  private getCompletedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: StatusClasses.CompleteSnag,
      [CallOffType.SnagExtra]: StatusClasses.CompleteSnag,
      [CallOffType.Extra]: StatusClasses.CompleteSnag,
      [CallOffType.Meeting]: StatusClasses.MeetingCosmetic,
      [CallOffType.SickAndHoliday]: StatusClasses.SickAndHoliday,
    };

    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.Completed;
  }

  private getConfirmedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.Snag]: StatusClasses.confirmedSnag,
      [CallOffType.SnagExtra]: StatusClasses.confirmedSnag,
      [CallOffType.Extra]: StatusClasses.confirmedSnag,
      [CallOffType.Meeting]: StatusClasses.Meeting,
    };

    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.confirmed;
  }

  private getPartAssignedStatusClass(typeId?: number): string {
    const completedStatusClassMap: Record<number, string> = {
      [CallOffType.SiteVisit]: StatusClasses.SiteVisit,
      [CallOffType.SnagExtra]: StatusClasses.SiteVisit,
      [CallOffType.SnagCallOff]: StatusClasses.SiteVisit,
      [CallOffType.Snag]: StatusClasses.UnAssigned,
      [CallOffType.UnAvailable]: StatusClasses.Unavailable,
    };
    return completedStatusClassMap[typeId ?? -1] ?? StatusClasses.Assigned;
  }

  getDeletedCalloffs(
    getDeletedCallOffs: boolean,
    pageIndex: number,
    pageSize: number,
    sort?: string,
    filter?: string,
  ): Observable<PagedResult<getDeletedTasksModel>> {
    const params: any = {
      page: pageIndex,
      pageSize: pageSize,
      getDeletedCallOffs: getDeletedCallOffs,
    };

    if (filter) params.filter = filter;
    if (sort) params.sort = sort;

    return this.http.get<PagedResult<any>>(`${this.apiUrl}Calloff/GetDeletedCallOffsPaginated`, { params }).pipe(
      map((response: any) => this.transformPagedResult(response.result)),
      catchError((error) => {
        console.error('Error fetching deleted call offs:', error);
        return of({ totalCount: 0, data: [] });
      }),
    );
  }

  private transformPagedResult(response: any): PagedResult<getDeletedTasksModel> {
    return {
      totalCount: response.totalCount,
      data: response?.data?.map((task) => this.mapTaskToModel(task)) || [],
    };
  }

  private mapTaskToModel(task: CalloffDto): getDeletedTasksModel {
    return {
      callref: task.callref,
      typeid: this.getType(task.typeid),
      status: this.getStatuses(task.status),
      notes: task.notes,
      createdBy: task.created_by,
      datecomplete: task.datecomplete,
      date_created: task.date_created,
      datescheduled: task.datescheduled,
      siteText: task.sitetext,
      deleted: 'Deleted'.toUpperCase(),
      siteId: task.siteid,
    };
  }

  getAuditLogForCallRef(callRef: number): Observable<AuditDto[]> {
    return this.http.get<AuditDto[]>(`${this.apiUrl}Calloff/GetAuditLogForCallRef?callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  getVCallOffServices(callRef: number): Observable<VCalloffService[]> {
    return this.http.get<VCalloffService[]>(`${this.apiUrl}Calloff/GetVCallOffServices?callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  getVSiteNotes(callRef: number): Observable<VSiteNotesModel[]> {
    return this.http.get<VCalloffService[]>(`${this.apiUrl}CallOff/GetVSiteNotes?callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  getCallOffServices(callRef: number): Observable<CallOffService[]> {
    return this.http.get<any>(`${this.apiUrl}Calloff/GetCallOffServices?callRef=${callRef}`).pipe(
      map((res) => {
        return res.result;
      }),
    );
  }

  getSiteDetails(callRef: number): Observable<SiteResult> {
    return this.http.get<any>(`${this.apiUrl}Calloff/GetSiteDetails?callRef=${callRef}`).pipe(
      map((res) => {
        return res.result;
      }),
    );
  }

  getSiteAndCalloffDetails(callRef: number): Observable<[CallOffService[], SiteResult]> {
    return forkJoin([this.getCallOffServices(callRef), this.getSiteDetails(callRef)]);
  }

  GetAllOutStandingCallOffs(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}Calloff/GetAllOutStandingCallOffs`).pipe(
      map((res: any) => {
        const result = res.result as OutStandingCallOffDto[];
        return result.map((task) => ({
          callRef: task.callOffNo,
          typeId: task.typeId,
          customerId: task.customer,
          siteName: task.site,
          plotDescription: task.plots,
          serviceDescription: task.service,
          dateScheduled: task.dateScheduled,
          duration: task.duration,
          staff: task.staff,
          startTime: task.startTime,
          id: task.id,
          index_staff_qty: task.IndexStaffQty,
        }));
      }),
      catchError((error) => {
        console.error('Error fetching outstanding call offs:', error);
        return of([]);
      }),
    );
  }

  getStaffForCallOff(callRef: number): Observable<StaffDto[]> {
    return this.http.get<StaffDto[]>(`${this.apiUrl}Calloff/GetStaffForCallOff?callRef=${callRef}`).pipe(
      map((res: any) => {
        return res.result;
      }),
    );
  }

  getAppointmentCondition(typeId: CallOffType, status: CallOffStatus): AppointmentCondition | null {
    if (typeId === CallOffType.InOffice && status === CallOffStatus.Assigned) {
      return AppointmentCondition.IsInOffice;
    }
    if (typeId === CallOffType.UnAvailable && status === CallOffStatus.Assigned) {
      return AppointmentCondition.IsUnavailable;
    }
    if (typeId === CallOffType.SickAndHoliday && status === CallOffStatus.Completed) {
      return AppointmentCondition.IsSickAndHoliday;
    }
    return null;
  }

  getcolores(): Observable<ColoursDto[]> {
    return this.http.get<any>(`${this.apiUrl}Colours/GetAllColours`).pipe(
      map((res) => {
        return res.result;
      }),
    );
  }

  getServicesDeleted(callRef: number): Observable<VCalloffServiceDeleted[]> {
    return this.http.get<any>(`${this.apiUrl}Calloff/GetServicesDeleted?callRef=${callRef}`).pipe(
      map((res) => {
        return res.result;
      }),
    );
  }
}
