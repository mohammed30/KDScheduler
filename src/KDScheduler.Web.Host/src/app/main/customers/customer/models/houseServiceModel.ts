export class PagedResultDtoOfGetHouse_serviceForViewDto implements IPagedResultDtoOfGetHouse_serviceForViewDto {
    items!: GetHouse_serviceForViewDto[] | undefined;
    totalCount!: number;

    constructor(data?: IPagedResultDtoOfGetHouse_serviceForViewDto) {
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
                    this.items!.push(GetHouse_serviceForViewDto.fromJS(item));
            }
            this.totalCount = _data["totalCount"];
        }
    }

    static fromJS(data: any): PagedResultDtoOfGetHouse_serviceForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new PagedResultDtoOfGetHouse_serviceForViewDto();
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

export interface IPagedResultDtoOfGetHouse_serviceForViewDto {
    items: GetHouse_serviceForViewDto[] | undefined;
    totalCount: number;
}

export class GetHouse_serviceForViewDto implements IGetHouse_serviceForViewDto {
    house_service!: House_serviceDto;

    constructor(data?: IGetHouse_serviceForViewDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.house_service = _data["house_service"] ? House_serviceDto.fromJS(_data["house_service"]) : <any>undefined;
        }
    }

    static fromJS(data: any): GetHouse_serviceForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new GetHouse_serviceForViewDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["house_service"] = this.house_service ? this.house_service.toJSON() : <any>undefined;
        return data;
    }
}

export interface IGetHouse_serviceForViewDto {
    house_service: House_serviceDto;
}

export class House_serviceDto implements IHouse_serviceDto {
    id!: number;
    serviceID!: number;
    price!: number;
    houseID!: number;
    service_name!: string | undefined;
    priority!: number;
    sell!: number;
    deleted!: boolean;
    time!: number;
    permetre!: boolean;
    qty!: number;
    unit_cost!: number;
    unit_sell!: number;

    constructor(data?: IHouse_serviceDto) {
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
            this.serviceID = _data["serviceID"];
            this.price = _data["price"];
            this.houseID = _data["houseID"];
            this.service_name = _data["service_name"];
            this.priority = _data["priority"];
            this.sell = _data["sell"];
            this.deleted = _data["deleted"];
            this.time = _data["time"];
            this.permetre = _data["permetre"];
            this.qty = _data["qty"];
            this.unit_cost = _data["unit_cost"];
            this.unit_sell = _data["unit_sell"];
        }
    }

    static fromJS(data: any): House_serviceDto {
        data = typeof data === 'object' ? data : {};
        let result = new House_serviceDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["serviceID"] = this.serviceID;
        data["price"] = this.price;
        data["houseID"] = this.houseID;
        data["service_name"] = this.service_name;
        data["priority"] = this.priority;
        data["sell"] = this.sell;
        data["deleted"] = this.deleted;
        data["time"] = this.time;
        data["permetre"] = this.permetre;
        data["qty"] = this.qty;
        data["unit_cost"] = this.unit_cost;
        data["unit_sell"] = this.unit_sell;
        return data;
    }
}

export interface IHouse_serviceDto {
    id: number;
    serviceID: number;
    price: number;
    houseID: number;
    service_name: string | undefined;
    priority: number;
    sell: number;
    deleted: boolean;
    time: number;
    permetre: boolean;
    qty: number;
    unit_cost: number;
    unit_sell: number;
}
export class CreateOrEditHouse_serviceDto implements ICreateOrEditHouse_serviceDto {
    id!: number;
    serviceID!: number;
    price!: number;
    houseID!: number;
    service_name!: string;
    priority!: number;
    sell!: number;
    deleted!: boolean;
    time!: number;
    permetre!: boolean;
    qty!: number;
    unit_cost!: number;
    unit_sell!: number;

    constructor(data?: ICreateOrEditHouse_serviceDto) {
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
            this.serviceID = _data["serviceID"];
            this.price = _data["price"];
            this.houseID = _data["houseID"];
            this.service_name = _data["service_name"];
            this.priority = _data["priority"];
            this.sell = _data["sell"];
            this.deleted = _data["deleted"];
            this.time = _data["time"];
            this.permetre = _data["permetre"];
            this.qty = _data["qty"];
            this.unit_cost = _data["unit_cost"];
            this.unit_sell = _data["unit_sell"];
        }
    }

    static fromJS(data: any): CreateOrEditHouse_serviceDto {
        data = typeof data === 'object' ? data : {};
        let result = new CreateOrEditHouse_serviceDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["serviceID"] = this.serviceID;
        data["price"] = this.price;
        data["houseID"] = this.houseID;
        data["service_name"] = this.service_name;
        data["priority"] = this.priority;
        data["sell"] = this.sell;
        data["deleted"] = this.deleted;
        data["time"] = this.time;
        data["permetre"] = this.permetre;
        data["qty"] = this.qty;
        data["unit_cost"] = this.unit_cost;
        data["unit_sell"] = this.unit_sell;
        return data;
    }
}

export interface ICreateOrEditHouse_serviceDto {
    id: number;
    serviceID: number;
    price: number;
    houseID: number;
    service_name: string;
    priority: number;
    sell: number;
    deleted: boolean;
    time: number;
    permetre: boolean;
    qty: number;
    unit_cost: number;
    unit_sell: number;
}