export class PagedResultDtoOfGetHouseForViewDto implements IPagedResultDtoOfGetHouseForViewDto {
    items!: GetHouseForViewDto[] | undefined;
    totalCount!: number;

    constructor(data?: IPagedResultDtoOfGetHouseForViewDto) {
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
                    this.items!.push(GetHouseForViewDto.fromJS(item));
            }
            this.totalCount = _data["totalCount"];
        }
    }

    static fromJS(data: any): PagedResultDtoOfGetHouseForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new PagedResultDtoOfGetHouseForViewDto();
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

export interface IPagedResultDtoOfGetHouseForViewDto {
    items: GetHouseForViewDto[] | undefined;
    totalCount: number;
}

export class GetHouseForViewDto implements IGetHouseForViewDto {
    house!: HouseDto;

    constructor(data?: IGetHouseForViewDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.house = _data["house"] ? HouseDto.fromJS(_data["house"]) : <any>undefined;
        }
    }

    static fromJS(data: any): GetHouseForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new GetHouseForViewDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["house"] = this.house ? this.house.toJSON() : <any>undefined;
        return data;
    }
}

export interface IGetHouseForViewDto {
    house: HouseDto;
}

export class HouseDto implements IHouseDto {
    id!: number;
    house_name!: string | undefined;
    customerid!: number;
    siteid!: number;
    deleted!: boolean;

    constructor(data?: IHouseDto) {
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
            this.house_name = _data["house_name"];
            this.customerid = _data["customerid"];
            this.siteid = _data["siteid"];
            this.deleted = _data["deleted"];
        }
    }

    static fromJS(data: any): HouseDto {
        data = typeof data === 'object' ? data : {};
        let result = new HouseDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["house_name"] = this.house_name;
        data["customerid"] = this.customerid;
        data["siteid"] = this.siteid;
        data["deleted"] = this.deleted;
        return data;
    }
}

export interface IHouseDto {
    id: number;
    house_name: string | undefined;
    customerid: number;
    siteid: number;
    deleted: boolean;
}

export class CreateOrEditHouseDto implements ICreateOrEditHouseDto {
    id!: number;
    house_name!: string;
    customerid!: number;
    siteid!: number;
    deleted!: boolean;

    constructor(data?: ICreateOrEditHouseDto) {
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
            this.house_name = _data["house_name"];
            this.customerid = _data["customerid"];
            this.siteid = _data["siteid"];
            this.deleted = _data["deleted"];
        }
    }

    static fromJS(data: any): CreateOrEditHouseDto {
        data = typeof data === 'object' ? data : {};
        let result = new CreateOrEditHouseDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["house_name"] = this.house_name;
        data["customerid"] = this.customerid;
        data["siteid"] = this.siteid;
        data["deleted"] = this.deleted;
        return data;
    }
}

export interface ICreateOrEditHouseDto {
    id: number;
    house_name: string;
    customerid: number;
    siteid: number;
    deleted: boolean;
}