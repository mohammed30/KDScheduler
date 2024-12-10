import { DateTime } from "luxon";

export class PagedResultDtoOfGetCustomerForViewDto implements IPagedResultDtoOfGetCustomerForViewDto {
    items!: GetCustomerForViewDto[] | undefined;
    totalCount!: number;

    constructor(data?: IPagedResultDtoOfGetCustomerForViewDto) {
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
                    this.items!.push(GetCustomerForViewDto.fromJS(item));
            }
            this.totalCount = _data["totalCount"];
        }
    }

    static fromJS(data: any): PagedResultDtoOfGetCustomerForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new PagedResultDtoOfGetCustomerForViewDto();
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

export interface IPagedResultDtoOfGetCustomerForViewDto {
    items: GetCustomerForViewDto[] | undefined;
    totalCount: number;
}

export class GetCustomerForViewDto implements IGetCustomerForViewDto {
    customer!: CustomerDto;
    site !: SiteDto;
    calloff!: CalloffDto;
    constructor(data?: IGetCustomerForViewDto) {
        if (data) {
            for (var property in data) {
                if (data.hasOwnProperty(property))
                    (<any>this)[property] = (<any>data)[property];
            }
        }
    }

    init(_data?: any) {
        if (_data) {
            this.customer = _data["customer"] ? CustomerDto.fromJS(_data["customer"]) : <any>undefined;
            this.site = _data["site"] ? SiteDto.fromJS(_data["site"]) : <any>undefined;
            this.calloff = _data["calloff"] ? CalloffDto.fromJS(_data["calloff"]) : <any>undefined;
       
        }
    }

    static fromJS(data: any): GetCustomerForViewDto {
        data = typeof data === 'object' ? data : {};
        let result = new GetCustomerForViewDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["customer"] = this.customer ? this.customer.toJSON() : <any>undefined;
        data["site"] = this.site ? this.site.toJSON() : <any>undefined;
        data["calloff"] = this.calloff ? this.calloff.toJSON() : <any>undefined;

        return data;
    }
}

export interface IGetCustomerForViewDto {
    customer: CustomerDto;
    site : SiteDto;
    calloff: CalloffDto;

}

export class CustomerDto implements ICustomerDto {
    id!: number;
    company!: string | undefined;
    address_1!: string | undefined;
    address_2!: string | undefined;
    address_3!: string | undefined;
    address_4!: string | undefined;
    address_5!: string | undefined;
    telephone!: string | undefined;
    mobile!: string | undefined;
    contact!: string | undefined;
    email!: string | undefined;
    notes!: string | undefined;
    status!: number;
    fax!: string | undefined;
    deleted!: boolean;
    customer_id!: number;
    constructor(data?: ICustomerDto) {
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
            this.company = _data["company"];
            this.address_1 = _data["address_1"];
            this.address_2 = _data["address_2"];
            this.address_3 = _data["address_3"];
            this.address_4 = _data["address_4"];
            this.address_5 = _data["address_5"];
            this.telephone = _data["telephone"];
            this.mobile = _data["mobile"];
            this.contact = _data["contact"];
            this.email = _data["email"];
            this.notes = _data["notes"];
            this.status = _data["status"];
            this.fax = _data["fax"];
            this.deleted = _data["deleted"];
            this.customer_id=_data["customer_id"];
        }
    }

    static fromJS(data: any): CustomerDto {
        data = typeof data === 'object' ? data : {};
        let result = new CustomerDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["company"] = this.company;
        data["address_1"] = this.address_1;
        data["address_2"] = this.address_2;
        data["address_3"] = this.address_3;
        data["address_4"] = this.address_4;
        data["address_5"] = this.address_5;
        data["telephone"] = this.telephone;
        data["mobile"] = this.mobile;
        data["contact"] = this.contact;
        data["email"] = this.email;
        data["notes"] = this.notes;
        data["status"] = this.status;
        data["fax"] = this.fax;
        data["deleted"] = this.deleted;
        data["customer_id"]=this.customer_id;
        return data;
    }
}

export interface ICustomerDto {
    id: number;
    company: string | undefined;
    address_1: string | undefined;
    address_2: string | undefined;
    address_3: string | undefined;
    address_4: string | undefined;
    address_5: string | undefined;
    telephone: string | undefined;
    mobile: string | undefined;
    contact: string | undefined;
    email: string | undefined;
    notes: string | undefined;
    status: number;
    fax: string | undefined;
    deleted: boolean;
    customer_id: number;
}

export class SiteDto implements ISiteDto {
    id!: number;
    customerid!: number;
    company!: string | undefined;
    site_name!: string | undefined;
    site_address_1!: string | undefined;
    site_address_2!: string | undefined;
    site_address_3!: string | undefined;
    site_address_4!: string | undefined;
    site_address_5!: string | undefined;
    site_status!: number;
    purchase_order!: string | undefined;
    payment_terms!: string | undefined;
    notes_site!: string | undefined;
    notes_internal!: string | undefined;
    calloff_notice!: number;
    deleted!: boolean;
    date_start!: DateTime;
    date_complete!: DateTime;
    status!: number;
    complete!: number;
    createdby!: string | undefined;
    createddate!: DateTime;
    disable_no!: boolean;
    validation1!: number;
    validation2!: number;
    validation3!: number;
    validation4!: number;
    notes_preplaster!: string | undefined;
    notes_ext_frames!: string | undefined;
    notes_int_frames!: string | undefined;
    notes_Sanitary!: string | undefined;
    notes_part_skiting!: string | undefined;
    qslimit!: number;
    complete_Overide!: boolean;

    constructor(data?: ISiteDto) {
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
            this.customerid = _data["customerid"];
            this.company = _data["company"];
            this.site_name = _data["site_name"];
            this.site_address_1 = _data["site_address_1"];
            this.site_address_2 = _data["site_address_2"];
            this.site_address_3 = _data["site_address_3"];
            this.site_address_4 = _data["site_address_4"];
            this.site_address_5 = _data["site_address_5"];
            this.site_status = _data["site_status"];
            this.purchase_order = _data["purchase_order"];
            this.payment_terms = _data["payment_terms"];
            this.notes_site = _data["notes_site"];
            this.notes_internal = _data["notes_internal"];
            this.calloff_notice = _data["calloff_notice"];
            this.deleted = _data["deleted"];
            this.date_start = _data["date_start"] ? DateTime.fromISO(_data["date_start"].toString()) : <any>undefined;
            this.date_complete = _data["date_complete"] ? DateTime.fromISO(_data["date_complete"].toString()) : <any>undefined;
            this.status = _data["status"];
            this.complete = _data["complete"];
            this.createdby = _data["createdby"];
            this.createddate = _data["createddate"] ? DateTime.fromISO(_data["createddate"].toString()) : <any>undefined;
            this.disable_no = _data["disable_no"];
            this.validation1 = _data["validation1"];
            this.validation2 = _data["validation2"];
            this.validation3 = _data["validation3"];
            this.validation4 = _data["validation4"];
            this.notes_preplaster = _data["notes_preplaster"];
            this.notes_ext_frames = _data["notes_ext_frames"];
            this.notes_int_frames = _data["notes_int_frames"];
            this.notes_Sanitary = _data["notes_Sanitary"];
            this.notes_part_skiting = _data["notes_part_skiting"];
            this.qslimit = _data["qslimit"];
            this.complete_Overide = _data["complete_Overide"];
        }
    }

    static fromJS(data: any): SiteDto {
        data = typeof data === 'object' ? data : {};
        let result = new SiteDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["customerid"] = this.customerid;
        data["company"] = this.company;
        data["site_name"] = this.site_name;
        data["site_address_1"] = this.site_address_1;
        data["site_address_2"] = this.site_address_2;
        data["site_address_3"] = this.site_address_3;
        data["site_address_4"] = this.site_address_4;
        data["site_address_5"] = this.site_address_5;
        data["site_status"] = this.site_status;
        data["purchase_order"] = this.purchase_order;
        data["payment_terms"] = this.payment_terms;
        data["notes_site"] = this.notes_site;
        data["notes_internal"] = this.notes_internal;
        data["calloff_notice"] = this.calloff_notice;
        data["deleted"] = this.deleted;
        data["date_start"] = this.date_start ? this.date_start.toString() : <any>undefined;
        data["date_complete"] = this.date_complete ? this.date_complete.toString() : <any>undefined;
        data["status"] = this.status;
        data["complete"] = this.complete;
        data["createdby"] = this.createdby;
        data["createddate"] = this.createddate ? this.createddate.toString() : <any>undefined;
        data["disable_no"] = this.disable_no;
        data["validation1"] = this.validation1;
        data["validation2"] = this.validation2;
        data["validation3"] = this.validation3;
        data["validation4"] = this.validation4;
        data["notes_preplaster"] = this.notes_preplaster;
        data["notes_ext_frames"] = this.notes_ext_frames;
        data["notes_int_frames"] = this.notes_int_frames;
        data["notes_Sanitary"] = this.notes_Sanitary;
        data["notes_part_skiting"] = this.notes_part_skiting;
        data["qslimit"] = this.qslimit;
        data["complete_Overide"] = this.complete_Overide;
        return data;
    }
}

export interface ISiteDto {
    id: number;
    customerid: number;
    company: string | undefined;
    site_name: string | undefined;
    site_address_1: string | undefined;
    site_address_2: string | undefined;
    site_address_3: string | undefined;
    site_address_4: string | undefined;
    site_address_5: string | undefined;
    site_status: number;
    purchase_order: string | undefined;
    payment_terms: string | undefined;
    notes_site: string | undefined;
    notes_internal: string | undefined;
    calloff_notice: number;
    deleted: boolean;
    date_start: DateTime;
    date_complete: DateTime;
    status: number;
    complete: number;
    createdby: string | undefined;
    createddate: DateTime;
    disable_no: boolean;
    validation1: number;
    validation2: number;
    validation3: number;
    validation4: number;
    notes_preplaster: string | undefined;
    notes_ext_frames: string | undefined;
    notes_int_frames: string | undefined;
    notes_Sanitary: string | undefined;
    notes_part_skiting: string | undefined;
    qslimit: number;
    complete_Overide: boolean;
}

export class CalloffDto implements ICalloffDto {
    id!: number;
    plot_description!: string | undefined;
    staff!: string | undefined;
    staffid!: number;
    datescheduled!: DateTime;
    datecomplete!: DateTime;
    status!: number;
    siteid!: number;
    service_description!: string | undefined;
    slot!: number;
    datescheduledend!: DateTime;
    duration!: number;
    start_time!: number;
    sitetext!: string | undefined;
    callref!: number;
    deleted!: number;
    notes!: string | undefined;
    typeid!: number;
    index_staff_qty!: number;
    index_staff_number!: number;
    index_days_qty!: number;
    index_days_number!: number;
    notesprice!: number;
    totalprice!: number;
    next_available!: boolean;
    hide_site_notes!: boolean;
    hide_spec_notes!: boolean;
    reminder!: boolean;
    reminder_Notes!: string | undefined;
    reminder_Repeat!: boolean;
    date_created!: DateTime;
    requested_by!: string | undefined;
    created_by!: string | undefined;
    note_count!: number;
    colours!: string | undefined;
    job_notes!: string | undefined;
    am!: boolean;
    ftc_staffid!: number;
    ftc_duration!: number;
    ftc_start_time!: number;
    ftc_datescheduled!: DateTime;
    ftc_status!: number;

    constructor(data?: ICalloffDto) {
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
            this.plot_description = _data["plot_description"];
            this.staff = _data["staff"];
            this.staffid = _data["staffid"];
            this.datescheduled = _data["datescheduled"] ? DateTime.fromISO(_data["datescheduled"].toString()) : <any>undefined;
            this.datecomplete = _data["datecomplete"] ? DateTime.fromISO(_data["datecomplete"].toString()) : <any>undefined;
            this.status = _data["status"];
            this.siteid = _data["siteid"];
            this.service_description = _data["service_description"];
            this.slot = _data["slot"];
            this.datescheduledend = _data["datescheduledend"] ? DateTime.fromISO(_data["datescheduledend"].toString()) : <any>undefined;
            this.duration = _data["duration"];
            this.start_time = _data["start_time"];
            this.sitetext = _data["sitetext"];
            this.callref = _data["callref"];
            this.deleted = _data["deleted"];
            this.notes = _data["notes"];
            this.typeid = _data["typeid"];
            this.index_staff_qty = _data["index_staff_qty"];
            this.index_staff_number = _data["index_staff_number"];
            this.index_days_qty = _data["index_days_qty"];
            this.index_days_number = _data["index_days_number"];
            this.notesprice = _data["notesprice"];
            this.totalprice = _data["totalprice"];
            this.next_available = _data["next_available"];
            this.hide_site_notes = _data["hide_site_notes"];
            this.hide_spec_notes = _data["hide_spec_notes"];
            this.reminder = _data["reminder"];
            this.reminder_Notes = _data["reminder_Notes"];
            this.reminder_Repeat = _data["reminder_Repeat"];
            this.date_created = _data["date_created"] ? DateTime.fromISO(_data["date_created"].toString()) : <any>undefined;
            this.requested_by = _data["requested_by"];
            this.created_by = _data["created_by"];
            this.note_count = _data["note_count"];
            this.colours = _data["colours"];
            this.job_notes = _data["job_notes"];
            this.am = _data["am"];
            this.ftc_staffid = _data["ftc_staffid"];
            this.ftc_duration = _data["ftc_duration"];
            this.ftc_start_time = _data["ftc_start_time"];
            this.ftc_datescheduled = _data["ftc_datescheduled"] ? DateTime.fromISO(_data["ftc_datescheduled"].toString()) : <any>undefined;
            this.ftc_status = _data["ftc_status"];
        }
    }

    static fromJS(data: any): CalloffDto {
        data = typeof data === 'object' ? data : {};
        let result = new CalloffDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["plot_description"] = this.plot_description;
        data["staff"] = this.staff;
        data["staffid"] = this.staffid;
        data["datescheduled"] = this.datescheduled ? this.datescheduled.toString() : <any>undefined;
        data["datecomplete"] = this.datecomplete ? this.datecomplete.toString() : <any>undefined;
        data["status"] = this.status;
        data["siteid"] = this.siteid;
        data["service_description"] = this.service_description;
        data["slot"] = this.slot;
        data["datescheduledend"] = this.datescheduledend ? this.datescheduledend.toString() : <any>undefined;
        data["duration"] = this.duration;
        data["start_time"] = this.start_time;
        data["sitetext"] = this.sitetext;
        data["callref"] = this.callref;
        data["deleted"] = this.deleted;
        data["notes"] = this.notes;
        data["typeid"] = this.typeid;
        data["index_staff_qty"] = this.index_staff_qty;
        data["index_staff_number"] = this.index_staff_number;
        data["index_days_qty"] = this.index_days_qty;
        data["index_days_number"] = this.index_days_number;
        data["notesprice"] = this.notesprice;
        data["totalprice"] = this.totalprice;
        data["next_available"] = this.next_available;
        data["hide_site_notes"] = this.hide_site_notes;
        data["hide_spec_notes"] = this.hide_spec_notes;
        data["reminder"] = this.reminder;
        data["reminder_Notes"] = this.reminder_Notes;
        data["reminder_Repeat"] = this.reminder_Repeat;
        data["date_created"] = this.date_created ? this.date_created.toString() : <any>undefined;
        data["requested_by"] = this.requested_by;
        data["created_by"] = this.created_by;
        data["note_count"] = this.note_count;
        data["colours"] = this.colours;
        data["job_notes"] = this.job_notes;
        data["am"] = this.am;
        data["ftc_staffid"] = this.ftc_staffid;
        data["ftc_duration"] = this.ftc_duration;
        data["ftc_start_time"] = this.ftc_start_time;
        data["ftc_datescheduled"] = this.ftc_datescheduled ? this.ftc_datescheduled.toString() : <any>undefined;
        data["ftc_status"] = this.ftc_status;
        return data;
    }
}

export interface ICalloffDto {
    id: number;
    plot_description: string | undefined;
    staff: string | undefined;
    staffid: number;
    datescheduled: DateTime;
    datecomplete: DateTime;
    status: number;
    siteid: number;
    service_description: string | undefined;
    slot: number;
    datescheduledend: DateTime;
    duration: number;
    start_time: number;
    sitetext: string | undefined;
    callref: number;
    deleted: number;
    notes: string | undefined;
    typeid: number;
    index_staff_qty: number;
    index_staff_number: number;
    index_days_qty: number;
    index_days_number: number;
    notesprice: number;
    totalprice: number;
    next_available: boolean;
    hide_site_notes: boolean;
    hide_spec_notes: boolean;
    reminder: boolean;
    reminder_Notes: string | undefined;
    reminder_Repeat: boolean;
    date_created: DateTime;
    requested_by: string | undefined;
    created_by: string | undefined;
    note_count: number;
    colours: string | undefined;
    job_notes: string | undefined;
    am: boolean;
    ftc_staffid: number;
    ftc_duration: number;
    ftc_start_time: number;
    ftc_datescheduled: DateTime;
    ftc_status: number;
}

export class CreateOrEditCustomerDto implements ICreateOrEditCustomerDto {
    id!: number;
    company!: string;
    address_1!: string;
    address_2!: string;
    address_3!: string;
    address_4!: string;
    address_5!: string;
    telephone!: string;
    mobile!: string;
    contact!: string;
    email!: string;
    notes!: string;
    status!: number;
    fax!: string;
    deleted!: boolean;

    constructor(data?: ICreateOrEditCustomerDto) {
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
            this.company = _data["company"];
            this.address_1 = _data["address_1"];
            this.address_2 = _data["address_2"];
            this.address_3 = _data["address_3"];
            this.address_4 = _data["address_4"];
            this.address_5 = _data["address_5"];
            this.telephone = _data["telephone"];
            this.mobile = _data["mobile"];
            this.contact = _data["contact"];
            this.email = _data["email"];
            this.notes = _data["notes"];
            this.status = _data["status"];
            this.fax = _data["fax"];
            this.deleted = _data["deleted"];
        }
    }

    static fromJS(data: any): CreateOrEditCustomerDto {
        data = typeof data === 'object' ? data : {};
        let result = new CreateOrEditCustomerDto();
        result.init(data);
        return result;
    }

    toJSON(data?: any) {
        data = typeof data === 'object' ? data : {};
        data["id"] = this.id;
        data["company"] = this.company;
        data["address_1"] = this.address_1;
        data["address_2"] = this.address_2;
        data["address_3"] = this.address_3;
        data["address_4"] = this.address_4;
        data["address_5"] = this.address_5;
        data["telephone"] = this.telephone;
        data["mobile"] = this.mobile;
        data["contact"] = this.contact;
        data["email"] = this.email;
        data["notes"] = this.notes;
        data["status"] = this.status;
        data["fax"] = this.fax;
        data["deleted"] = this.deleted;
        return data;
    }
}

export interface ICreateOrEditCustomerDto {
    id: number;
    company: string;
    address_1: string;
    address_2: string;
    address_3: string;
    address_4: string;
    address_5: string;
    telephone: string;
    mobile: string;
    contact: string;
    email: string;
    notes: string;
    status: number;
    fax: string;
    deleted: boolean;
}
