import { Inject, Injectable, Optional } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { API_BASE_URL } from '@shared/service-proxies/service-proxies';
import { CreateOrEditHouseDto, PagedResultDtoOfGetHouseForViewDto } from '../models/houseModel';
@Injectable()

export class HouseAppService {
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
     * @param house_nameFilter (optional) 
     * @param maxcustomeridFilter (optional) 
     * @param mincustomeridFilter (optional) 
     * @param maxsiteidFilter (optional) 
     * @param minsiteidFilter (optional) 
     * @param deletedFilter (optional) 
     * @param sorting (optional) 
     * @param skipCount (optional) 
     * @param maxResultCount (optional) 
     * @return OK
     */
     getAll(filter: string | undefined, maxidFilter: number | undefined, minidFilter: number | undefined, house_nameFilter: string | undefined, maxcustomeridFilter: number | undefined, mincustomeridFilter: number | undefined, maxsiteidFilter: number | undefined, minsiteidFilter: number | undefined, deletedFilter: number | undefined, sorting: string | undefined, skipCount: number | undefined, maxResultCount: number | undefined): Observable<PagedResultDtoOfGetHouseForViewDto> {
        let url_ = this.baseUrl + "/api/services/app/House/GetAll?";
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
        if (house_nameFilter === null)
            throw new Error("The parameter 'house_nameFilter' cannot be null.");
        else if (house_nameFilter !== undefined)
            url_ += "house_nameFilter=" + encodeURIComponent("" + house_nameFilter) + "&";
        if (maxcustomeridFilter === null)
            throw new Error("The parameter 'maxcustomeridFilter' cannot be null.");
        else if (maxcustomeridFilter !== undefined)
            url_ += "MaxcustomeridFilter=" + encodeURIComponent("" + maxcustomeridFilter) + "&";
        if (mincustomeridFilter === null)
            throw new Error("The parameter 'mincustomeridFilter' cannot be null.");
        else if (mincustomeridFilter !== undefined)
            url_ += "MincustomeridFilter=" + encodeURIComponent("" + mincustomeridFilter) + "&";
        if (maxsiteidFilter === null)
            throw new Error("The parameter 'maxsiteidFilter' cannot be null.");
        else if (maxsiteidFilter !== undefined)
            url_ += "MaxsiteidFilter=" + encodeURIComponent("" + maxsiteidFilter) + "&";
        if (minsiteidFilter === null)
            throw new Error("The parameter 'minsiteidFilter' cannot be null.");
        else if (minsiteidFilter !== undefined)
            url_ += "MinsiteidFilter=" + encodeURIComponent("" + minsiteidFilter) + "&";
        if (deletedFilter === null)
            throw new Error("The parameter 'deletedFilter' cannot be null.");
        else if (deletedFilter !== undefined)
            url_ += "deletedFilter=" + encodeURIComponent("" + deletedFilter) + "&";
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
          .get<PagedResultDtoOfGetHouseForViewDto>(url_,options)
          .pipe(
              map((res: any) => res.body.result) // Access the body of the HTTP response
          );
          
    }

    CreateOrEditHouse(payload: CreateOrEditHouseDto) {
        const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        return this.http.post(this.baseUrl + "/api/services/app/House/CreateOrEdit", payload, { headers });
      }
}