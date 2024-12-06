import { Inject, Injectable, Optional } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { CreateOrEditMaint_serviceDto, PagedResultDtoOfGetMaint_serviceForViewDto } from './models/default_serviceModel';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
@Injectable()
export class DefaultServicesAppService {
    private apiUrl = environment.api.url;
    protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;
    private baseUrl: string;
    private http: HttpClient;

    constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
        this.http = http;
        this.baseUrl = baseUrl ?? "";
    }

    /**
   * @param filter (optional) 
   * @param maxidFilter (optional) 
   * @param minidFilter (optional) 
   * @param service_nameFilter (optional) 
   * @param maxpriorityFilter (optional) 
   * @param minpriorityFilter (optional) 
   * @param includeFilter (optional) 
   * @param deletedFilter (optional) 
   * @param permetreFilter (optional) 
   * @param maxunit_costFilter (optional) 
   * @param minunit_costFilter (optional) 
   * @param maxunit_sellFilter (optional) 
   * @param minunit_sellFilter (optional) 
   * @param exclude_noFilter (optional) 
   * @param sorting (optional) 
   * @param skipCount (optional) 
   * @param maxResultCount (optional) 
   * @return OK
   */


    getAllServices(filter: string | undefined, maxidFilter: number | undefined, minidFilter: number | undefined, service_nameFilter: string | undefined, maxpriorityFilter: number | undefined, minpriorityFilter: number | undefined, includeFilter: number | undefined, deletedFilter: number | undefined, permetreFilter: number | undefined, maxunit_costFilter: number | undefined, minunit_costFilter: number | undefined, maxunit_sellFilter: number | undefined, minunit_sellFilter: number | undefined, exclude_noFilter: number | undefined, sorting: string | undefined, skipCount: number | undefined, maxResultCount: number | undefined): Observable<PagedResultDtoOfGetMaint_serviceForViewDto> {
        let url_ = this.baseUrl + "/api/services/app/Maint_service/GetAll?";
        if (filter === null)
            throw new Error("The parameter 'filter' cannot be null.");
        else if (filter !== undefined)
            url_ += "Filter=" + encodeURIComponent("" + filter) + "&";
        if (maxidFilter === null)
            throw new Error("The parameter 'maxidFilter' cannot be null.");
        else if (maxidFilter !== undefined)
            url_ += "MaxidFilter=" + encodeURIComponent("" + maxidFilter) + "&";
        if (minidFilter === null)
            throw new Error("The parameter 'minidFilter' cannot be null.");
        else if (minidFilter !== undefined)
            url_ += "MinidFilter=" + encodeURIComponent("" + minidFilter) + "&";
        if (service_nameFilter === null)
            throw new Error("The parameter 'service_nameFilter' cannot be null.");
        else if (service_nameFilter !== undefined)
            url_ += "service_nameFilter=" + encodeURIComponent("" + service_nameFilter) + "&";
        if (maxpriorityFilter === null)
            throw new Error("The parameter 'maxpriorityFilter' cannot be null.");
        else if (maxpriorityFilter !== undefined)
            url_ += "MaxpriorityFilter=" + encodeURIComponent("" + maxpriorityFilter) + "&";
        if (minpriorityFilter === null)
            throw new Error("The parameter 'minpriorityFilter' cannot be null.");
        else if (minpriorityFilter !== undefined)
            url_ += "MinpriorityFilter=" + encodeURIComponent("" + minpriorityFilter) + "&";
        if (includeFilter === null)
            throw new Error("The parameter 'includeFilter' cannot be null.");
        else if (includeFilter !== undefined)
            url_ += "includeFilter=" + encodeURIComponent("" + includeFilter) + "&";
        if (deletedFilter === null)
            throw new Error("The parameter 'deletedFilter' cannot be null.");
        else if (deletedFilter !== undefined)
            url_ += "deletedFilter=" + encodeURIComponent("" + deletedFilter) + "&";
        if (permetreFilter === null)
            throw new Error("The parameter 'permetreFilter' cannot be null.");
        else if (permetreFilter !== undefined)
            url_ += "permetreFilter=" + encodeURIComponent("" + permetreFilter) + "&";
        if (maxunit_costFilter === null)
            throw new Error("The parameter 'maxunit_costFilter' cannot be null.");
        else if (maxunit_costFilter !== undefined)
            url_ += "Maxunit_costFilter=" + encodeURIComponent("" + maxunit_costFilter) + "&";
        if (minunit_costFilter === null)
            throw new Error("The parameter 'minunit_costFilter' cannot be null.");
        else if (minunit_costFilter !== undefined)
            url_ += "Minunit_costFilter=" + encodeURIComponent("" + minunit_costFilter) + "&";
        if (maxunit_sellFilter === null)
            throw new Error("The parameter 'maxunit_sellFilter' cannot be null.");
        else if (maxunit_sellFilter !== undefined)
            url_ += "Maxunit_sellFilter=" + encodeURIComponent("" + maxunit_sellFilter) + "&";
        if (minunit_sellFilter === null)
            throw new Error("The parameter 'minunit_sellFilter' cannot be null.");
        else if (minunit_sellFilter !== undefined)
            url_ += "Minunit_sellFilter=" + encodeURIComponent("" + minunit_sellFilter) + "&";
        if (exclude_noFilter === null)
            throw new Error("The parameter 'exclude_noFilter' cannot be null.");
        else if (exclude_noFilter !== undefined)
            url_ += "exclude_noFilter=" + encodeURIComponent("" + exclude_noFilter) + "&";
        if (sorting === null)
            throw new Error("The parameter 'sorting' cannot be null.");
        else if (sorting !== undefined)
            url_ += "Sorting=" + encodeURIComponent("" + sorting) + "&";
        if (skipCount === null)
            throw new Error("The parameter 'skipCount' cannot be null.");
        else if (skipCount !== undefined)
            url_ += "SkipCount=" + encodeURIComponent("" + skipCount) + "&";
        if (maxResultCount === null)
            throw new Error("The parameter 'maxResultCount' cannot be null.");
        else if (maxResultCount !== undefined)
            url_ += "MaxResultCount=" + encodeURIComponent("" + maxResultCount) + "&";
        url_ = url_.replace(/[?&]$/, "");

        let options_: any = {
            observe: "response" as const, // Ensures TypeScript type safety
            responseType: "json",        // Expect JSON response
            headers: new HttpHeaders({
                "Accept": "application/json" // Adjust based on API requirements
            })
        };

        return this.http
            .get<PagedResultDtoOfGetMaint_serviceForViewDto>(url_, options_)
            .pipe(
                map((res: any) => res.body.result) // Access the body of the HTTP response
            );

    }
    /*CreateOrEditService(payload: CreateOrEditMaint_serviceDto) {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(this.baseUrl + "/api/services/app/Maint_service/CreateOrEdit", payload, { headers })
            .subscribe({
                next: response => console.log('Response:', response),
                error: error => console.error('Error:', error)
            });
    }*/
    CreateOrEditService(payload: CreateOrEditMaint_serviceDto) {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(this.baseUrl + "/api/services/app/Maint_service/CreateOrEdit", payload, { headers });
      }
}