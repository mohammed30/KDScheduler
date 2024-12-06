import { Component, EventEmitter, Injector, Output, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';
import { CustomerAppServiceProxy } from './customer.service';
import { CreateOrEditCustomerDto, CustomerDto, GetCustomerForViewDto } from './models/customerModel';


@Component({
    selector: 'createOrEditCustomerModal',
    templateUrl: './create-or-edit-customer-modal.component.html',

})
export class CreateOrEditCustomerModalComponent extends AppComponentBase {
    @ViewChild('createOrEditCustomerModal', { static: true }) modal: ModalDirective;
    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();
    saving = false;
    GetCustomerForViewDto: GetCustomerForViewDto = new GetCustomerForViewDto();
    customer: CustomerDto = new CustomerDto

    customerId: number;
    title: string;

    constructor(injector: Injector, private _CustomerAppServiceProxy: CustomerAppServiceProxy) {
        super(injector);
    }

    show(customerId?: number): void {
       
        if (customerId != undefined) {
            this.customerId = customerId
            this.title = "Edit Customer"
            console.log('Customer ID:',  this.customerId);
            this.GetCustomersData(customerId)
        } else {
            this.title = "Add Customer"
        }
        this.modal.show();

    }
    GetCustomersData(customerId: number) {
        this._CustomerAppServiceProxy
            .getCustomerForView(customerId)
            .pipe()
            .subscribe({
                next: (result) => {
                    console.log(result)
                    this.GetCustomerForViewDto = result
                    this.customer = this.GetCustomerForViewDto.customer
                    console.log(this.customer)
                },
                error: (err) => {
                    console.error('Error fetching services:', err);
                },
            });
    }
    async save(): Promise<void> {
        this.customer.status = 0
        this.customer.deleted = false
        if (this.customerId != null) {
            this.customer.id = this.customerId
        }
        console.log(this.customer)
        const response: any = await this._CustomerAppServiceProxy
            .CreateOrEditCustomer(this.customer)
            .toPromise();

        if (response && response.success) {
            this.customer = new CustomerDto;
            this.modalSave.emit(null);
            this.modal.hide();
        } else {
            console.error("Failed to add customer:", response.message || "Unknown error");
        }
    }


    mapProperties<T, U>(source: T, target: U): U {
        return { ...target, ...source };
    }
    close(): void {
        this.customer = new CustomerDto
        this.modal.hide();
    }
}
