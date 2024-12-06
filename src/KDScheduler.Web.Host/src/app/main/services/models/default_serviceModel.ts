export class PagedResultDtoOfGetMaint_serviceForViewDto implements IPagedResultDtoOfGetMaint_serviceForViewDto {
    items!: GetMaint_serviceForViewDto[] | undefined;
    totalCount!: number;

    constructor(data?: IPagedResultDtoOfGetMaint_serviceForViewDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            if (Array.isArray(_data["items"])) {
                this.items = [] as any;
                for (let item of _data["items"])
                    this.items!.push(GetMaint_serviceForViewDto.fromJS(item));
            }
            this.totalCount = _data["totalCount"];
        }
    }

    static fromJS(data: any): PagedResultDtoOfGetMaint_serviceForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new PagedResultDtoOfGetMaint_serviceForViewDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        if (Array.isArray(this.items)) {
            data["items"] = [];
            for (let item of this.items)
                data["items"].push(item.toJSON());
        }
        data["totalCount"] = this.totalCount;
        return data;
    }
}

export interface IPagedResultDtoOfGetMaint_serviceForViewDto {
    items: GetMaint_serviceForViewDto[] | undefined;
    totalCount: number;
}

export class GetMaint_serviceForViewDto implements IGetMaint_serviceForViewDto {
    maint_service!: Maint_serviceDto;

    constructor(data?: IGetMaint_serviceForViewDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.maint_service = _data["maint_service"] ? Maint_serviceDto.fromJS(_data["maint_service"]) : <any>undefined;
        }
    }

    static fromJS(data: any): GetMaint_serviceForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new GetMaint_serviceForViewDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["maint_service"] = this.maint_service ? this.maint_service.toJSON() : <any>undefined;
        return data;
    }
}

export interface IGetMaint_serviceForViewDto {
    maint_service: Maint_serviceDto;
}

export class Maint_serviceDto implements IMaint_serviceDto {
    id!: number;
    service_name!: string | undefined;
    priority!: number;
    include!: boolean;
    deleted!: boolean;
    permetre!: boolean;
    unit_cost!: number;
    unit_sell!: number;
    exclude_no!: boolean;

    constructor(data?: IMaint_serviceDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.id = _data["id"];
            this.service_name = _data["service_name"];
            this.priority = _data["priority"];
            this.include = _data["include"];
            this.deleted = _data["deleted"];
            this.permetre = _data["permetre"];
            this.unit_cost = _data["unit_cost"];
            this.unit_sell = _data["unit_sell"];
            this.exclude_no = _data["exclude_no"];
        }
    }

    static fromJS(data: any): Maint_serviceDto {
        data = typeof data === 'object' ? data : {};
        let result = new Maint_serviceDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["service_name"] = this.service_name;
        data["priority"] = this.priority;
        data["include"] = this.include;
        data["deleted"] = this.deleted;
        data["permetre"] = this.permetre;
        data["unit_cost"] = this.unit_cost;
        data["unit_sell"] = this.unit_sell;
        data["exclude_no"] = this.exclude_no;
        return data;
    }
}

export interface IMaint_serviceDto {
    id: number;
    service_name: string | undefined;
    priority: number;
    include: boolean;
    deleted: boolean;
    permetre: boolean;
    unit_cost: number;
    unit_sell: number;
    exclude_no: boolean;
}

export class CreateOrEditMaint_serviceDto implements ICreateOrEditMaint_serviceDto {
    id!: number;
    service_name!: string;
    priority!: number;
    include!: boolean;
    deleted!: boolean;
    permetre!: boolean;
    unit_cost!: number;
    unit_sell!: number;
    exclude_no!: boolean;

    constructor(data?: ICreateOrEditMaint_serviceDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.id = _data["id"];
            this.service_name = _data["service_name"];
            this.priority = _data["priority"];
            this.include = _data["include"];
            this.deleted = _data["deleted"];
            this.permetre = _data["permetre"];
            this.unit_cost = _data["unit_cost"];
            this.unit_sell = _data["unit_sell"];
            this.exclude_no = _data["exclude_no"];
        }
    }

    static fromJS(data: any): CreateOrEditMaint_serviceDto {
        data = typeof data === 'object' ? data : {};
        let result = new CreateOrEditMaint_serviceDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["service_name"] = this.service_name;
        data["priority"] = this.priority;
        data["include"] = this.include;
        data["deleted"] = this.deleted;
        data["permetre"] = this.permetre;
        data["unit_cost"] = this.unit_cost;
        data["unit_sell"] = this.unit_sell;
        data["exclude_no"] = this.exclude_no;
        return data;
    }
}

export interface ICreateOrEditMaint_serviceDto {
    id: number;
    service_name: string;
    priority: number;
    include: boolean;
    deleted: boolean;
    permetre: boolean;
    unit_cost: number;
    unit_sell: number;
    exclude_no: boolean;
}