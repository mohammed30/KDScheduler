import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AddHouseUnderCustomerModalComponentRoutingModule } from './add-houseUnderCustomer-routing.module.js';
import { AddHouseUnderCustomerModalComponent } from './add-houseUnderCustomer-modal.component.js';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [AddHouseUnderCustomerModalComponent],
  imports: [AppSharedModule, AddHouseUnderCustomerModalComponentRoutingModule, DevExtreemModule, MaterialModule,FormsModule,CommonModule,ModalModule.forRoot(),
  ]
})
export class addHouseUnderCustomeremodule {}
