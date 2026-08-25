import { Injectable, Optional, Inject, InjectionToken } from '@angular/core';
import { map, Observable, throwError as _observableThrow, of as _observableOf, of } from 'rxjs';
import {
  HttpClient,
  HttpErrorResponse,
  HttpHeaders,
  HttpParams,
  HttpResponse,
  HttpResponseBase,
} from '@angular/common/http';
import {
  API_BASE_URL,
  CalloffDto,
  HouseDto,
  Plot_coloursDto,
  Plot_serviceDto,
  PlotDto,
  Site_ContactDto,
  SiteDto,
} from '@shared/service-proxies/service-proxies';

import { mergeMap as _observableMergeMap, catchError as _observableCatch, catchError } from 'rxjs/operators';
import { RemindersDto } from '@shared/service-proxies/service-proxies';
import { ConsoleLogger } from '@node_modules/@microsoft/signalr/dist/esm/Utils';
import { Evidence } from '../../call-off-app/components/evidence-gallery/evidence-gallery.component';


@Injectable()
export class TabletServiceProxy {
  private http: HttpClient;
  private baseUrl: string;
  protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;

  constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
    this.http = http;
    this.baseUrl = baseUrl ?? '';
  }
  UpdateTabletNote(callOffId: string, noteText: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UpdateTabletNote`;
    const params = new HttpParams()
      .set('calloffId', callOffId)
      .set('noteText', noteText);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      }),
      params: params
    };
    return this.http.put(url, null, options);
  }
  GetTabletMyNotes(callOffId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetTabletMyNotes`;
    let params = new HttpParams().set('callOffId', callOffId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  
  GetAllCustomers(
    AllFilter: boolean,
    ActiveCustomersFilter: boolean,
    InactiveCustomersFilter: boolean,
    CompleteSiteFilter: boolean,
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetAllCustomers`;
    let params = new HttpParams()
      .set('AllFilter', AllFilter.toString())
      .set('ActiveCustomersFilter', ActiveCustomersFilter.toString())
      .set('InactiveCustomersFilter', InactiveCustomersFilter.toString())
      .set('CompleteSiteFilter', CompleteSiteFilter.toString());

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params, // Attach params to options
    };

    return this.http.get(url, options);
  }
  SearchCustomers(companyName: string, siteName: string, calloff: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomers`;
    let params = new HttpParams().set('companyName', companyName).set('siteName', siteName).set('calloff', calloff);

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params, // Attach params to options
    };

    return this.http.get(url, options);
  }
  SearchCustomersByCompanyName(companyName: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersByCompanyName`;
    let params = new HttpParams().set('companyName', companyName);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params, // Attach params to options
    };

    return this.http.get(url, options);
  }
  SearchCustomersBySiteName(siteName: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersBySiteName`;
    let params = new HttpParams().set('siteName', siteName);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params, // Attach params to options
    };

    return this.http.get(url, options);
  }
  SearchCustomersBycalloff(calloff: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersByCalloff`;
    let params = new HttpParams().set('calloff', calloff);

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params, // Attach params to options
    };

    return this.http.get(url, options);
  }

  GetSiteData(customerid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/GetSiteById`;
    let params = new HttpParams();
    params = params.set('customerid', customerid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.get(url, options);
  }

  getPriorityEntities(): PriorityEntity[] {
    return priorityEntities;
  }
  GetPartServiceBySiteId(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPartServiceBySiteId`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetPartCallOffBySiteId(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPartCallOffBySiteId`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  // GetPartServiceBySiteId(siteid: string): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Customer/GetPartServiceBySiteId`;
  //   let params = new HttpParams().set('siteid', siteid);
  //   const options = {
  //     observe: 'response' as const,
  //     responseType: 'json' as const,
  //     headers: new HttpHeaders({
  //       Accept: 'application/json',
  //     }),
  //     params: params,
  //   };
  //   return this.http.get(url, options);
  // }
  GetCallOffEdit(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCallOffEdit`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  // ToggleDisableOn(siteid: string, switchAction: string): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Customer/UpdateDisabled`;
  //   const body = { siteid, switchAction };
  //   const headers = new HttpHeaders({
  //     'Accept': 'application/json',
  //     'Content-Type': 'application/json',
  //   });

  //   return this.http.post(url, body, { headers });
  // }

  GetAuditLogForSite(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetAuditLogForSite`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }

  ToggleDisableOn(siteId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/ToggleDisableNo`;
    // Send the request body
    const body = { siteId };

    const headers = new HttpHeaders({
      Accept: 'application/json',
      'Content-Type': 'application/json',
    });

    // Send a POST request
    return this.http.post(url, body, { headers });
  }
  GetHouseServicesByHouseId(houseId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetHouseServicesByHouseId`;
    let params = new HttpParams().set('houseId', houseId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetMaintServiceDetails(): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetMaintServiceDetails`;
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
    };
    return this.http.get(url, options);
  }
  GetPlotServicesById(plotid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPlotServicesById`;
    let params = new HttpParams().set('plotid', plotid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetPlotColors(plotId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Plot_colours/GetPlotColoursByPlotId`;
    let params = new HttpParams().set('plotId', plotId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetCallOffDelete(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCallOffDelete`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetGridDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetGridDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  


  GetPlotNamesBySiteId(
    siteid: string, 
  ): Observable<any> {
    let url = this.baseUrl + '/api/services/app/Customer/GetPlotNamesBySiteId';

    let params = new HttpParams()
        .set('siteId', siteid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.get(url, options);
  }
  GetGridDetailsPaging(
    siteid: string, 
    strpageNumber: string, 
    strpageSize: string,
    filterService?: string | null,
    filterColor?: string | null
  ): Observable<any> {
    let url = this.baseUrl + '/api/services/app/Customer/GetGridDetailsPaged';
    
    // Initialize params with required parameters
    let params = new HttpParams()
        .set('siteId', siteid)
        .set('strpageNumber', strpageNumber)
        .set('strpageSize', strpageSize);
    
    // Only add filter parameters if they have actual values
    if (filterService && filterService.trim() !== '') {
        params = params.set('filterService', filterService.trim());
    }
    
    if (filterColor && filterColor.trim() !== '') {
        params = params.set('filterColor', filterColor.trim());
    }

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.get(url, options);
  }
  GetSiteExestingCalloffById(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSiteExestingCalloffById`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetSiteTagetCalloffs(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSiteTagetCalloffs`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetSitePartCompleteById(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSitePartCompleteById`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetCustomerName(customerId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCustomerName`;
    let params = new HttpParams().set('customerId', customerId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetSiteDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSiteDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  getColors(): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Colours/GetAllColoursService`;
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
    };
    return this.http.get(url, options);
  }
  updateCallOffForPlot(callOffId: string, targetCell: string, plotId: string, columnName: string): Observable<any> {
    const apiUrl = `${this.baseUrl}/api/services/app/Site/UpdateCallOffForPlot`;

    const params = new HttpParams()
      .set('callOffId', callOffId)
      .set('plotId', plotId)
      .set('targetCell', targetCell)
      .set('columnName', columnName);

    return this.http
      .put(apiUrl, null, { params })
      .pipe
      // catchError(this.handleError)  // Add error handling
      ();
  }

  private handleError(error: HttpErrorResponse) {
    console.error('API Error:', error);
  }

  updateSiteCustomerByID(siteId: string, customerId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/updateSiteCustomerByID`;

    const params = new HttpParams().set('siteId', siteId).set('customerId', customerId);

    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.put(url, null, options); // Sending `null` as body since we're using query params
  }

  UpdateSiteDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/UpdateSiteDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  DeleteReminder(reference: number): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/DeleteReminder`;

    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: new HttpParams().set('reference', reference.toString()), // Passing reference as query param
    };

    return this.http.delete(url, options);
  }
  DeleteCallOff(reference: number): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/DeleteCallOff`;

    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: new HttpParams().set('reference', reference.toString()), // Passing reference as query param
    };

    return this.http.delete(url, options);
  }
  createReminder(model: RemindersDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/createReminder`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  saveColorService(model: Plot_coloursDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Plot_colours/CreateOrEdit`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  SaveNewCallOff(model: CalloffDto, originalCallOffId: number = 0): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/CallOff/CreateNewCallOff?originalCallOffId=${originalCallOffId}`;
    const content = JSON.stringify(model);

    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  UpdateSite(model: SiteDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/UpdateSite`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http.request('post', url, options).pipe(
      _observableMergeMap((response: any) => {
        return this.processUpdateSite(response);
      }),
      _observableCatch((response: any) => {
        if (response instanceof HttpResponseBase) {
          try {
            return this.processUpdateSite(response as any);
          } catch (e) {
            return _observableThrow(e) as Observable<any>;
          }
        } else {
          return _observableThrow(response) as Observable<any>;
        }
      }),
    );
  }
  private processUpdateSite(response: HttpResponseBase): Observable<any> {
    const status = response.status;
    const responseBlob =
      response instanceof HttpResponse
        ? response.body
        : (response as any).error instanceof Blob
          ? (response as any).error
          : undefined;

    if (status === 200 || status === 204) {
      return new Observable<any>((observer) => {
        observer.next(responseBlob);
        observer.complete();
      });
    } else {
      return new Observable<any>((observer) => {
        observer.error(new Error('An unexpected server error occurred.'));
        observer.complete();
      });
    }
  }
  SaveNewSite(model: SiteDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/SaveNewSite`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewPlot(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewPlot(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  // UpdatePlot(plot: PlotDto): Observable<void> {
  //   return this.http.put<void>('/api/services/app/Customer/UpdatePlot', plot);
  // }
  UpdatePlot(model: PlotDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UpdatePlot`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http.request('post', url, options).pipe(
      _observableMergeMap((response: any) => {
        return this.processUpdateSite(response);
      }),
      _observableCatch((response: any) => {
        if (response instanceof HttpResponseBase) {
          try {
            return this.processUpdateSite(response as any);
          } catch (e) {
            return _observableThrow(e) as Observable<any>;
          }
        } else {
          return _observableThrow(response) as Observable<any>;
        }
      }),
    );
  }
  SaveNewPlot(model: PlotDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlot`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewPlot(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewPlot(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  private processSaveNewPlot(response: HttpResponseBase): Observable<any> {
    const status = response.status;
    const responseBlob =
      response instanceof HttpResponse
        ? response.body
        : (response as any).error instanceof Blob
          ? (response as any).error
          : undefined;

    if (status === 200 || status === 204) {
      return new Observable<any>((observer) => {
        observer.next(responseBlob);
        observer.complete();
      });
    } else if (status !== 200 && status !== 204) {
      return new Observable<any>((observer) => {
        observer.error(new Error('An unexpected server error occurred.'));
        observer.complete();
      });
    } else {
      return new Observable<any>((observer) => {
        observer.complete();
      });
    }
  }
  SaveNewPlotServicemultiple(model: Plot_serviceDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlotServicemultiple`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  SaveNewPlotService(model: Plot_serviceDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlotService`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  // UpdatePlotService(plotService: Plot_serviceDto): Observable<void> {
  //   return this.http.put<void>('/api/services/app/Plot/UpdatePlotService', plotService);
  // }
  UpdatePlotService(model: Plot_serviceDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UpdatePlotService`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http.request('post', url, options).pipe(
      _observableMergeMap((response: any) => {
        return this.processUpdateSite(response);
      }),
      _observableCatch((response: any) => {
        if (response instanceof HttpResponseBase) {
          try {
            return this.processUpdateSite(response as any);
          } catch (e) {
            return _observableThrow(e) as Observable<any>;
          }
        } else {
          return _observableThrow(response) as Observable<any>;
        }
      }),
    );
  }
  DeleteSiteContact(contactId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/DeleteSiteContact?contactId=${encodeURIComponent(contactId)}`;
    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http.post(url, { contactId }, options);
  }
  UpdatePlotServiceCallOffs(plotserviceIds: string[], CallOffRef: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/UpdatePlotServiceCallOffs`;
    // Append multiple plotserviceIds as query parameters
    let params = new HttpParams();
    plotserviceIds.forEach((id) => {
      params = params.append('plotserviceId', id);
    });
    params = params.set('CallOffRef', CallOffRef);
    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.put(url, null, options); // Sending `null` as body since we're using query params
  }
  UpdatePlotServiceCallOff(plotserviceId: string, CallOffRef: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/UpdatePlotServiceCallOff`;
    const params = new HttpParams().set('plotserviceId', plotserviceId).set('CallOffRef', CallOffRef);
    const options = {
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };

    return this.http.put(url, null, options); // Sending `null` as body since we're using query params
  }
  UpdateSiteContact(model: Site_ContactDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UpdateSiteContact`;
    const content = JSON.stringify(model);

    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  AddSiteContact(model: Site_ContactDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/AddSiteContact`;
    const content = JSON.stringify(model);

    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  SaveNewCallOffe(model: CalloffDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/CallOff/CreateNewCallOffe`;
    const content = JSON.stringify(model);

    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
  private processSaveNewCallOff(response: HttpResponseBase): Observable<any> {
    const status = response.status;
    const responseBlob =
      response instanceof HttpResponse
        ? response.body
        : (response as any).error instanceof Blob
          ? (response as any).error
          : undefined;

    if (status === 200 || status === 204) {
      return new Observable<any>((observer) => {
        observer.next(responseBlob);
        observer.complete();
      });
    } else if (status !== 200 && status !== 204) {
      return new Observable<any>((observer) => {
        observer.error(new Error('An unexpected server error occurred.'));
        observer.complete();
      });
    } else {
      return new Observable<any>((observer) => {
        observer.complete();
      });
    }
  }

  GetHouseDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetHouseDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  // UpdateSite(model: SiteDto): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Site/UpdateSite`;
  //   const content = JSON.stringify(model);
  //   const options = {
  //       body: content,
  //       observe: 'response' as const,
  //       responseType: 'json' as const,
  //       headers: new HttpHeaders({
  //           'Accept': 'application/json',
  //           'Content-Type': 'application/json',
  //       }),
  //   };
  UpdateHouseDetails(model: HouseDto): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UpdateHouseDetails`;
    const content = JSON.stringify(model);
    const options = {
      body: content,
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
        'Content-Type': 'application/json',
      }),
    };

    return this.http
      .request('post', url, options)
      .pipe(
        _observableMergeMap((response: any) => {
          return this.processSaveNewCallOff(response);
        }),
      )
      .pipe(
        _observableCatch((response: any) => {
          if (response instanceof HttpResponseBase) {
            try {
              return this.processSaveNewCallOff(response as any);
            } catch (e) {
              return _observableThrow(e) as Observable<any>;
            }
          } else {
            return _observableThrow(response) as Observable<any>;
          }
        }),
      );
  }
 

  GetCalloffId(reference: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCalloffId`;
    let params = new HttpParams().set('reference', reference);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetCalloffDetails(calloffid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCalloffDetails`;
    let params = new HttpParams().set('calloffid', calloffid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetPloteDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPloteDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  protected processCreateOrEdit(response: HttpResponseBase): Observable<void> {
    const status = response.status;
    const responseBlob =
      response instanceof HttpResponse
        ? response.body
        : (response as any).error instanceof Blob
          ? (response as any).error
          : undefined;

    let _headers: any = {};
    if (response.headers) {
      for (let key of response.headers.keys()) {
        _headers[key] = response.headers.get(key);
      }
    }
    if (status === 200) {
      return blobToText(responseBlob).pipe(
        _observableMergeMap((_responseText: string) => {
          return _observableOf(null as any);
        }),
      );
    } else if (status !== 200 && status !== 204) {
      return blobToText(responseBlob).pipe(
        _observableMergeMap((_responseText: string) => {
          return throwException('An unexpected server error occurred.', status, _responseText, _headers);
        }),
      );
    }
    return _observableOf(null as any);
  }
  GetPlotServiceeDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPlotServiceDetails`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  getDisabledOnOffStatus(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/getDisabledOnOffStatus`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetSiteNotes(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSiteNotes`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetPlotDetails(plotId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPlotDetails`;
    let params = new HttpParams().set('plotId', plotId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  UploadEvidence(formData: FormData): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/UploadEvidence`;
    return this.http.post(url, formData);
  }
  GetSiteContact(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetSiteContact`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetCompletedJobs(siteid: string): Observable<any> {
    // Set tenant ID to 1 to ensure proper authorization
    abp.multiTenancy.setTenantIdCookie(1);
    
    const url = `${this.baseUrl}/api/services/app/Customer/GetCompletedJobs`;
    let params = new HttpParams().set('siteid', siteid);
    
    // Add the tenant ID to the request headers
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      [abp.multiTenancy.tenantIdCookieName]: '1' // Explicitly set tenant ID in header
    });
    
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: headers,
      params: params,
    };
    
    return this.http.get(url, options);
  }
  GetPlotsTablet(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPlotsTablet`;
    let params = new HttpParams().set('siteid', siteid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetCalloffdata(calloffId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCalloffDetailsTablet`;
    let params = new HttpParams().set('calloffId', calloffId);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  GetOpenedJobs(siteid: string): Observable<any> {
    // Set tenant ID to 1 to ensure proper authorization
    abp.multiTenancy.setTenantIdCookie(1);
    
    const url = `${this.baseUrl}/api/services/app/Customer/GetOpenedJobs`;
    let params = new HttpParams().set('siteid', siteid);
    
    // Add the tenant ID to the request headers
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      [abp.multiTenancy.tenantIdCookieName]: '1' // Explicitly set tenant ID in header
    });
    
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: headers,
      params: params,
    };
    
    return this.http.get(url, options);
  }
  GetGridDetailsPaged(
    siteId: string,
    strpageNumber: string,
    strpageSize: string,
    filterService: string = null,
    filterColor: string = null
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetGridDetailsPaged`;
    let params = new HttpParams()
      .set('siteId', siteId)
      .set('strpageNumber', strpageNumber)
      .set('strpageSize', strpageSize);
    
    if (filterService) params = params.set('filterService', filterService);
    if (filterColor) params = params.set('filterColor', filterColor);

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        Accept: 'application/json',
      }),
      params: params,
    };
    return this.http.get(url, options);
  }
  /**
   * Loads evidence for a given plot.
   * @param plotId The plot ID to fetch evidence for.
   * @returns Observable of Evidence array.
   */
  getEvidence(plotId: string): Observable<Evidence[]> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetEvidence`;
    const params = new HttpParams().set('plotId', plotId);
    const options = {
      params,
      headers: new HttpHeaders({ Accept: 'application/json' }),
    };
    return this.http.get<Evidence[]>(url, options);
  }
}
const priorityEntities: PriorityEntity[] = [
  { id: 0, text: 'All' },
  { id: 1, text: 'Active Customers' },
  { id: 2, text: 'Inactive Customers' },
  { id: 3, text: 'Complete Site' },
];
export class PriorityEntity {
  id: number;

  text: string;
}
export class Customer {
  customer_id: number;

  company: string;

  address_1: string;

  address_2: string;

  contact: string;
}
export class CellInfo {
  cellElement?: HTMLElement;
  rowIndex!: Number;
  columnIndex!: Number;
}

export class SelectedRange {
  startRowIndex?: Number;
  endRowIndex?: Number;
  startColumnIndex?: Number;
  endColumnIndex?: Number;
}

function blobToText(blob: any): Observable<string> {
  return new Observable<string>((observer: any) => {
    if (!blob) {
      observer.next('');
      observer.complete();
    } else {
      let reader = new FileReader();
      reader.onload = (event) => {
        observer.next((event.target as any).result);
        observer.complete();
      };
      reader.readAsText(blob);
    }
  });
}
function throwException(
  message: string,
  status: number,
  response: string,
  headers: { [key: string]: any },
  result?: any,
): Observable<any> {
  if (result !== null && result !== undefined) return _observableThrow(result);
  else return _observableThrow(new ApiException(message, status, response, headers, null));
}
export class ApiException extends Error {
  override message: string;
  status: number;
  response: string;
  headers: { [key: string]: any };
  result: any;

  constructor(message: string, status: number, response: string, headers: { [key: string]: any }, result: any) {
    super();

    this.message = message;
    this.status = status;
    this.response = response;
    this.headers = headers;
    this.result = result;
  }

  protected isApiException = true;

  static isApiException(obj: any): obj is ApiException {
    return obj.isApiException === true;
  }
}
export class TaskStatus {
  constructor(
    public id: number,
    public label: string,
    public icon: string,
    public value: string,
  ) {}

  // A static array of available statuses.
  // You can add or remove items as needed.
  public static readonly STATUSES: TaskStatus[] = [
    new TaskStatus(1, 'Not Started', 'schedule', 'NOT_STARTED'),
    new TaskStatus(2, 'In Progress', 'autorenew', 'IN_PROGRESS'),
    new TaskStatus(3, 'Deferred', 'pause', 'DEFERRED'),
    new TaskStatus(4, 'Need Assistance', 'help_outline', 'NEED_ASSISTANCE'),
    new TaskStatus(5, 'Completed', 'check_circle', 'COMPLETED'),
  ];
}
export class Tab {
  id: number;

  text: string;

  icon: string;
}
const employees = [
  {
    id: 0,
    icon: 'user',
    text: 'Exesting Calloff',
    notes: '',
  },
  {
    id: 1,
    icon: 'user',
    text: 'Part Complete',
    notes: '',
  },
];

@Injectable()
export class TabService {
  getEmployees(): Tab[] {
    return employees;
  }
}
