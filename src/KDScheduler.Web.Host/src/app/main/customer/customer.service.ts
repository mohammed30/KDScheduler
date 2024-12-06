import { Injectable, Optional , Inject,  InjectionToken} from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
import { CreateOrEditCustomerDto, CustomerDto, GetCustomerForViewDto, PagedResultDtoOfGetCustomerForViewDto } from './models/customerModel';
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
  
  GetAllCustomers(
    AllFilter: boolean,
    ActiveCustomersFilter: boolean,
    InactiveCustomersFilter: boolean,
    CompleteSiteFilter: boolean
  ): Observable<PagedResultDtoOfGetCustomerForViewDto>{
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
    return this.http
    .get<PagedResultDtoOfGetCustomerForViewDto>(url,options)
    .pipe(
        map((res: any) => res.body.result) // Access the body of the HTTP response
    );
    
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
  getCustomerForView(customerid: number | undefined): Observable<GetCustomerForViewDto> {
    let url = this.baseUrl + "/api/services/app/Customer/GetCustomerForView?";
    let params = new HttpParams();
    params = params.set('id', customerid);
    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
      params: params 
    };
    return this.http
    .get<GetCustomerForViewDto>(url,options)
    .pipe(
        map((res: any) => res.body.result) // Access the body of the HTTP response
    );
   
  }

  CreateOrEditCustomer(payload: CreateOrEditCustomerDto) {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(this.baseUrl + "/api/services/app/Customer/CreateOrEdit", payload, { headers });
  }
  
}
 

  
  