import { Inject, Injectable, Optional } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL, CreateOrEditPlot_serviceDto, PagedResultDtoOfGetPlot_serviceForViewDto } from '@shared/service-proxies/service-proxies';
@Injectable()

export class DefaultCustomerService {
   protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;
    private baseUrl: string;
    private http: HttpClient;

    constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
        this.http = http;
        this.baseUrl = baseUrl ?? "";
    }

     /**
     * @param customerId (optional)      
     * @return OK
     */
     getAll(customerId: number | undefined): Observable<PagedResultDtoOfGetPlot_serviceForViewDto> {
        let url_ = this.baseUrl + "/api/services/app/Plot_service/GetPlot_servicesForCustomer?";
        if (customerId === null)
            throw new Error("The parameter 'customerId' cannot be null.");
        else if (customerId !== undefined)
            url_ += "customerId=" + encodeURIComponent("" + customerId) + "&";
        url_ = url_.replace(/[?&]$/, "");

        const options = {
            observe: 'response' as const,
            responseType: 'json' as const,
            headers: new HttpHeaders({
              'Accept': 'application/json',
            }),
          
          };
          return this.http
          .get<PagedResultDtoOfGetPlot_serviceForViewDto>(url_,options)
          .pipe(
              map((res: any) => res.body.result) // Access the body of the HTTP response
          );
          
    }
    getAllForSite(siteId: number | undefined): Observable<PagedResultDtoOfGetPlot_serviceForViewDto> {
        let url_ = this.baseUrl + "/api/services/app/Plot_service/GetPlot_servicesForSite?";
        if (siteId === null)
            throw new Error("The parameter 'siteId' cannot be null.");
        else if (siteId !== undefined)
            url_ += "siteId=" + encodeURIComponent("" + siteId) + "&";
        url_ = url_.replace(/[?&]$/, "");

        const options = {
            observe: 'response' as const,
            responseType: 'json' as const,
            headers: new HttpHeaders({
              'Accept': 'application/json',
            }),
          
          };
          return this.http
          .get<PagedResultDtoOfGetPlot_serviceForViewDto>(url_,options)
          .pipe(
              map((res: any) => res.body.result) // Access the body of the HTTP response
          );
          
    }
    CreateOrEdit(payload: CreateOrEditPlot_serviceDto) {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(this.baseUrl + "/api/services/app/Plot_service/CreateOrEdit", payload, { headers });
      }
}