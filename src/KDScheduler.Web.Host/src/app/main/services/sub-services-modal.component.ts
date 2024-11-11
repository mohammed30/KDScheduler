import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';


@Component({
    selector: 'subservicesModal',
    templateUrl: './sub-services-modal.component.html',
   
})
export class SubServicesModalComponent extends AppComponentBase {
    @ViewChild('subservicesModal', { static: true }) modal: ModalDirective;
   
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
