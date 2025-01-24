import { Injectable, Optional , Inject,  InjectionToken} from '@angular/core';
import { map, Observable, throwError as _observableThrow, of as _observableOf  } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams ,HttpResponse, HttpResponseBase} from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL, CalloffDto, Plot_serviceDto, PlotDto,  } from '@shared/service-proxies/service-proxies';
import { CallOffStatus } from '../schedule/Enums/call-off-status';
import { mergeMap as _observableMergeMap, catchError as _observableCatch } from 'rxjs/operators';
import { VSiteNotesModel } from '../schedule/models/vsite-notes-model';
import { VCalloffService } from '../schedule/models/vcall-off-service-model';

@Injectable()
export class EditSiteAppServiceProxy {

    private http: HttpClient;
    private baseUrl: string;
    protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;

    constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
        this.http = http;
        this.baseUrl = baseUrl ?? "";
    }

  GetAllCustomers(
    AllFilter: boolean,
    ActiveCustomersFilter: boolean,
    InactiveCustomersFilter: boolean,
    CompleteSiteFilter: boolean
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
        'Accept': 'application/json',
      }),
      params: params, // Attach params to options
    };
  
    return this.http.get(url, options);
  }
  SearchCustomers(
    companyName: string,
    siteName: string,
    calloff: string,
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomers`;
    let params = new HttpParams()
      .set('companyName', companyName)
      .set('siteName', siteName)
      .set('calloff', calloff);
  
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, // Attach params to options
    };
  
    return this.http.get(url, options);
  }
  SearchCustomersByCompanyName(
    companyName: string,
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersByCompanyName`;
    let params = new HttpParams()
      .set('companyName', companyName)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, // Attach params to options
    };
  
    return this.http.get(url, options);
  }
  SearchCustomersBySiteName(
    siteName: string,
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersBySiteName`;
    let params = new HttpParams()
      .set('siteName', siteName)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, // Attach params to options
    };
  
    return this.http.get(url, options);
  }
  SearchCustomersBycalloff(
    calloff: string,
  ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/SearchCustomersByCalloff`;
    let params = new HttpParams()
      .set('calloff', calloff);
  
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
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
        'Accept': 'application/json',
      }),
      params: params 
    };

    return this.http.get(url, options);
  }
  getPriorityEntities(): PriorityEntity[] {
    return priorityEntities;
  }
  GetCallOffEdit(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCallOffEdit`;
    let params = new HttpParams()
      .set('siteid', siteid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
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
    let params = new HttpParams()
      .set('siteid', siteid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options);
  }
  // getSiteNotes(sitid: string): Observable<VSiteNotesModel[]> {
  //   return this.http.get<VCalloffService[]>(`${this.apiUrl}CallOff/GetVSiteNotes?callRef=${sitid}`).pipe(
  //     map((res: any) => {
  //       return res.result;
  //     }),
  //   );
  // }
  ToggleDisableOn(siteId: string): Observable<any> {
    debugger;
    const url = `${this.baseUrl}/api/services/app/Customer/ToggleDisableNo`;
    // Send the request body
    const body = { siteId };
  
    const headers = new HttpHeaders({
      'Accept': 'application/json',
      'Content-Type': 'application/json',
    });
  
    // Send a POST request
    return this.http.post(url, body, { headers });
  }
  GetHouseServicesByHouseId(houseId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetHouseServicesByHouseId`;
    let params = new HttpParams()
      .set('houseId', houseId)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options);
  }
 
  GetPlotServicesById(plotid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetPlotServicesById`;
    let params = new HttpParams()
      .set('plotid', plotid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options);
  }
  GetCallOffDelete(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetCallOffDelete`;
    let params = new HttpParams()
      .set('siteid', siteid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options);
  }
  GetGridDetails(siteid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetGridDetails`;
    let params = new HttpParams()
      .set('siteid', siteid)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options);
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

  /**
   * @param body (optional)
   * @return OK
   */
  // createOrEdit(body: CreateOrEditCustomerDto | undefined): Observable<void> {
  //   let url_ = this.baseUrl + '/api/services/app/Customer/CreateOrEdit';
  //   url_ = url_.replace(/[?&]$/, '');

  //   const content_ = JSON.stringify(body);

  //   let options_: any = {
  //     body: content_,
  //     observe: 'response',
  //     responseType: 'blob',
  //     headers: new HttpHeaders({
  //       'Content-Type': 'application/json',
  //     }),
  //   };

  //   return this.http
  //     .request('post', url_, options_)
  //     .pipe(
  //       _observableMergeMap((response_: any) => {
  //         return this.processCreateOrEdit(response_);
  //       }),
  //     )
  //     .pipe(
  //       _observableCatch((response_: any) => {
  //         if (response_ instanceof HttpResponseBase) {
  //           try {
  //             return this.processCreateOrEdit(response_ as any);
  //           } catch (e) {
  //             return _observableThrow(e) as any as Observable<void>;
  //           }
  //         } else return _observableThrow(response_) as any as Observable<void>;
  //       }),
  //     );
  // }
  DeletePlot(plotId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/DeletePlot`;
    let params = new HttpParams().set('plotId', plotId); // Ensure the parameter matches the backend API's expected format
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params,
    };
    return this.http.post(url, null, options); // POST request with no body
  }
  GetGridDetailsPaging(siteid: string,strpageNumber:string, strpageSize:string ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetGridDetailsPaged`;
    let params = new HttpParams()
      .set('siteid', siteid)
      .set('strpageNumber', strpageNumber)
      .set('strpageSize', strpageSize)
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params, 
    };
    return this.http.get(url, options).pipe(map((res: any) => {
      console.log(res);
      return res.body.result;}));
  }
GetSiteDetails(siteid: string): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/GetSiteDetails`;
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
}
// SaveNewCallOff(model: CalloffDto ): Observable<any> {
//   debugger; 
//   const url = `${this.baseUrl}/api/services/app/CallOff/CreateNewCallOff`;
//   const headers = new HttpHeaders({
//     'Accept': 'application/json',
//     'Content-Type': 'application/json'
//   });

//   return this.http.post(url, model, { headers });
// }
SaveNewCallOff(model: CalloffDto): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/CallOff/CreateNewCallOff`;
  const content = JSON.stringify(model);

  const options = {
    body: content,
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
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
SaveNewPlot(model: PlotDto): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlot`;
  const content = JSON.stringify(model);
  const options = {
    body: content,
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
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
    response instanceof HttpResponse ? response.body : (response as any).error instanceof Blob ? (response as any).error : undefined;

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
SaveNewPlotService(model: Plot_serviceDto): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlotService`;
  const content = JSON.stringify(model);
  const options = {
    body: content,
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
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
UpdatePlotService(model: Plot_serviceDto): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/SaveNewPlotService`;
  const content = JSON.stringify(model);
  const options = {
    body: content,
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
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
      'Accept': 'application/json',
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
    response instanceof HttpResponse ? response.body : (response as any).error instanceof Blob ? (response as any).error : undefined;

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
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
}
GetCalloffDetails(calloffid: string): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/GetCalloffDetails`;
  let params = new HttpParams()
    .set('calloffid', calloffid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
}
GetPloteDetails(siteid: string): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/GetPloteDetails`;
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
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
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
}
getDisabledOnOffStatus(siteid: string): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/getDisabledOnOffStatus`;
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
}

GetSiteContact(siteid: string): Observable<any> {
  const url = `${this.baseUrl}/api/services/app/Customer/GetSiteContact`;
  let params = new HttpParams()
    .set('siteid', siteid)
  const options = {
    observe: 'response' as const,
    responseType: 'json' as const,
    headers: new HttpHeaders({
      'Accept': 'application/json',
    }),
    params: params, 
  };
  return this.http.get(url, options);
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
  export class CellInfo{
    cellElement?: HTMLElement;
    rowIndex!: Number;
    columnIndex!: Number;
  }
  
  export class SelectedRange {
    startRowIndex ?: Number;
    endRowIndex ?: Number;
    startColumnIndex ?: Number;
    endColumnIndex ?: Number;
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