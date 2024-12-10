import { Inject, Injectable, Optional } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
import { CreateOrEditHouse_serviceDto, PagedResultDtoOfGetHouse_serviceForViewDto } from '../models/houseServiceModel';
@Injectable()

export class HouseServicesAppService {
    private apiUrl = environment.api.url;
    protected jsonParseReviver: ((key: string, value: any) => any) | undefined = undefined;
    private baseUrl: string;
    private http: HttpClient;

    constructor(@Inject(HttpClient) http: HttpClient, @Optional() @Inject(API_BASE_URL) baseUrl?: string) {
        this.http = http;
        this.baseUrl = baseUrl ?? "";
    }

    
    getAllServices(filter: string | undefined, maxidFilter: number | undefined, minidFilter: number | undefined, maxserviceIDFilter: number | undefined, minserviceIDFilter: number | undefined, maxpriceFilter: number | undefined, minpriceFilter: number | undefined, maxhouseIDFilter: number | undefined, minhouseIDFilter: number | undefined, service_nameFilter: string | undefined, maxpriorityFilter: number | undefined, minpriorityFilter: number | undefined, maxsellFilter: number | undefined, minsellFilter: number | undefined, deletedFilter: number | undefined, maxtimeFilter: number | undefined, mintimeFilter: number | undefined, permetreFilter: number | undefined, maxqtyFilter: number | undefined, minqtyFilter: number | undefined, maxunit_costFilter: number | undefined, minunit_costFilter: number | undefined, maxunit_sellFilter: number | undefined, minunit_sellFilter: number | undefined, sorting: string | undefined, skipCount: number | undefined, maxResultCount: number | undefined): Observable<PagedResultDtoOfGetHouse_serviceForViewDto> {
        let url_ = this.baseUrl + "/api/services/app/House_service/GetAll?";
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
        if (maxserviceIDFilter === null)
            throw new Error("The parameter 'maxserviceIDFilter' cannot be null.");
        else if (maxserviceIDFilter !== undefined)
            url_ += "MaxserviceIDFilter=" + encodeURIComponent("" + maxserviceIDFilter) + "&";
        if (minserviceIDFilter === null)
            throw new Error("The parameter 'minserviceIDFilter' cannot be null.");
        else if (minserviceIDFilter !== undefined)
            url_ += "MinserviceIDFilter=" + encodeURIComponent("" + minserviceIDFilter) + "&";
        if (maxpriceFilter === null)
            throw new Error("The parameter 'maxpriceFilter' cannot be null.");
        else if (maxpriceFilter !== undefined)
            url_ += "MaxpriceFilter=" + encodeURIComponent("" + maxpriceFilter) + "&";
        if (minpriceFilter === null)
            throw new Error("The parameter 'minpriceFilter' cannot be null.");
        else if (minpriceFilter !== undefined)
            url_ += "MinpriceFilter=" + encodeURIComponent("" + minpriceFilter) + "&";
        if (maxhouseIDFilter === null)
            throw new Error("The parameter 'maxhouseIDFilter' cannot be null.");
        else if (maxhouseIDFilter !== undefined)
            url_ += "MaxhouseIDFilter=" + encodeURIComponent("" + maxhouseIDFilter) + "&";
        if (minhouseIDFilter === null)
            throw new Error("The parameter 'minhouseIDFilter' cannot be null.");
        else if (minhouseIDFilter !== undefined)
            url_ += "MinhouseIDFilter=" + encodeURIComponent("" + minhouseIDFilter) + "&";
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
        if (maxsellFilter === null)
            throw new Error("The parameter 'maxsellFilter' cannot be null.");
        else if (maxsellFilter !== undefined)
            url_ += "MaxsellFilter=" + encodeURIComponent("" + maxsellFilter) + "&";
        if (minsellFilter === null)
            throw new Error("The parameter 'minsellFilter' cannot be null.");
        else if (minsellFilter !== undefined)
            url_ += "MinsellFilter=" + encodeURIComponent("" + minsellFilter) + "&";
        if (deletedFilter === null)
            throw new Error("The parameter 'deletedFilter' cannot be null.");
        else if (deletedFilter !== undefined)
            url_ += "deletedFilter=" + encodeURIComponent("" + deletedFilter) + "&";
        if (maxtimeFilter === null)
            throw new Error("The parameter 'maxtimeFilter' cannot be null.");
        else if (maxtimeFilter !== undefined)
            url_ += "MaxtimeFilter=" + encodeURIComponent("" + maxtimeFilter) + "&";
        if (mintimeFilter === null)
            throw new Error("The parameter 'mintimeFilter' cannot be null.");
        else if (mintimeFilter !== undefined)
            url_ += "MintimeFilter=" + encodeURIComponent("" + mintimeFilter) + "&";
        if (permetreFilter === null)
            throw new Error("The parameter 'permetreFilter' cannot be null.");
        else if (permetreFilter !== undefined)
            url_ += "permetreFilter=" + encodeURIComponent("" + permetreFilter) + "&";
        if (maxqtyFilter === null)
            throw new Error("The parameter 'maxqtyFilter' cannot be null.");
        else if (maxqtyFilter !== undefined)
            url_ += "MaxqtyFilter=" + encodeURIComponent("" + maxqtyFilter) + "&";
        if (minqtyFilter === null)
            throw new Error("The parameter 'minqtyFilter' cannot be null.");
        else if (minqtyFilter !== undefined)
            url_ += "MinqtyFilter=" + encodeURIComponent("" + minqtyFilter) + "&";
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

        const options = {
            observe: 'response' as const,
            responseType: 'json' as const,
            headers: new HttpHeaders({
              'Accept': 'application/json',
            }),
          
          };
          return this.http
          .get<PagedResultDtoOfGetHouse_serviceForViewDto>(url_,options)
          .pipe(
              map((res: any) => res.body.result) // Access the body of the HTTP response
          );
        
    }

    CreateOrEditHouseService(payload: CreateOrEditHouse_serviceDto) {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(this.baseUrl + "/api/services/app/House_service/CreateOrEdit", payload, { headers });
      }
}