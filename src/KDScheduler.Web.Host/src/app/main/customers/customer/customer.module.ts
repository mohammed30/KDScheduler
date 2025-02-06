import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerComponent } from './customer.component';
import { CreateOrEditCustomerModalComponent } from './create-or-edit-customer-modal.component';
import { HouseModalComponent } from './house-modal.component';
import { ServicesModalComponent } from './services-modal.component';
import { MaterialModule } from '@app/shared/modules/material.module';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { CustomerPopupComponent } from './customer.popup.component';

@NgModule({
  declarations: [CustomerComponent, CustomerPopupComponent,CreateOrEditCustomerModalComponent,HouseModalComponent,ServicesModalComponent],
  imports: [AppSharedModule, CustomerRoutingModule, AdminSharedModule,DevExtreemModule],
  exports: [CustomerComponent, CreateOrEditCustomerModalComponent,HouseModalComponent,ServicesModalComponent,CustomerPopupComponent],
})
export class CustomerModule {}
