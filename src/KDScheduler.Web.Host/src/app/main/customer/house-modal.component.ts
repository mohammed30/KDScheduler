import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';


@Component({
    selector: 'houseModal',
    templateUrl: './house-modal.component.html',
    styleUrls: ['./house-modal.component.css'],
})
export class HouseModalComponent extends AppComponentBase {
    @ViewChild('houseModal', { static: true }) modal: ModalDirective;
   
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
