import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';


@Component({
    selector: 'createOrEditCustomerModal',
    templateUrl: './create-or-edit-customer-modal.component.html',
    
})
export class CreateOrEditCustomerModalComponent extends AppComponentBase {
    @ViewChild('createOrEditCustomerModal', { static: true }) modal: ModalDirective;
   
    saving = false;
    resettingPermissions = false;

    userId: number;
    userName: string;

    constructor(injector: Injector) {
        super(injector);
    }

    show(): void {
         
            this.modal.show();
       
    }

    save(): void {
       
    }

    resetPermissions(): void {
       
    }

    close(): void {
        this.modal.hide();
    }
}
