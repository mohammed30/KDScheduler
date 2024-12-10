import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';


@Component({
    selector: 'servicesModal',
    templateUrl: './services-modal.component.html',
   
})
export class ServicesModalComponent extends AppComponentBase {
    @ViewChild('servicesModal', { static: true }) modal: ModalDirective;
   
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
