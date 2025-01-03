import { Injectable, Optional , Inject,  InjectionToken} from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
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
  