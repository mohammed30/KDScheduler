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
  GetAllCustomers(): Observable<any> {
    const url = `${this.baseUrl}/api/services/app/Customer/GetAllCustomers`;

    const options = {
      observe: 'response' as const,
      responseType: 'json' as const,
      headers: new HttpHeaders({
        'Accept': 'application/json',
      }),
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
  
    // Hotel_Class: string;
  
    // City: string;
  
    // Price: number;
  
    // Images: Array<any>;
  }
  
  