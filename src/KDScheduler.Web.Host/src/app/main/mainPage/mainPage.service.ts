import { Injectable, Optional , Inject,  InjectionToken} from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
@Injectable()
export class CustomerAppServiceProxy {
    private http: HttpClient;
    private baseUrl: string;
    protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;

    constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
        this.http = http;
        this.baseUrl = baseUrl ?? "";
    }
  /**
     * @param tableName (optional) 
     * @return Success
     */
  // GetAllCustomers(AllFilter: boolean, ActiveCustomersFilter: boolean, InactiveCustomersFilter: boolean, CompleteSiteFilter: boolean): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Customer/GetAllCustomers`;
  //   let params = new HttpParams();
  //   params = params.set('AllFilter', AllFilter);
  //   const options = {
  //     observe: 'response' as const,
  //     responseType: 'json' as const,
  //     headers: new HttpHeaders({
  //       'Accept': 'application/json',
  //     }),
  //   };

  //   return this.http.get(url, options);
  // }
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
  SearchCustomersGen(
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
  GetSiteDetailsByCustomerIdPaged(customerId: string,strpageNumber:string, strpageSize:string ): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/GetSiteDetailsByCustomerIdPaged`;
    let params = new HttpParams();
    params = params.set('customerId', customerId);
    params = params.set('pageNumber', strpageNumber);
    params = params.set('pageSize', strpageSize);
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
  // GetSiteData(customerid: string): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Site/GetSiteById`;
  //   let params = new HttpParams();
  //   params = params.set('customerid', customerid);
  //   const options = {
  //     observe: 'response' as const,
  //     responseType: 'json' as const,
  //     headers: new HttpHeaders({
  //       'Accept': 'application/json',
  //     }),
  //     params: params 
  //   };

  //   return this.http.get(url, options);
  // }
 
  GetSiteDetailsByCustomerIdAsync(customerid: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/GetSiteDetailsByCustomerId`;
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
  // DeletePlot(plotId: string): Observable<any> {
  //   const url = `${this.baseUrl}/api/services/app/Customer/DeletePlot`;
  //   let params = new HttpParams().set('plotId', plotId);
  //   const options = {
  //     observe: 'response' as const,
  //     responseType: 'json' as const,
  //     headers: new HttpHeaders({
  //       Accept: 'application/json',
  //     }),
  //     params: params,
  //   };
  //   return this.http.post(url, null, options);
  // }
  /**
   * Delete site by ID
   * @param siteId The ID of the site to delete
   * @returns Observable with the deletion result
   */
  deleteSite(siteId: string): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Site/DeleteSite`;
    let params = new HttpParams().set('siteId', siteId);
    
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params
    };

    return this.http.post(url, null, options);
  }
  
  getPriorityEntities(): PriorityEntity[] {
    return priorityEntities;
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
  
    customerStatus?: string;
  
    // Hotel_Class: string;
  
    // City: string;
  
    // Price: number;
  
    // Images: Array<any>;
  }
  
  