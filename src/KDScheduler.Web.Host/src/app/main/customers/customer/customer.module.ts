import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerComponent } from './customer.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { CreateOrEditCustomerModalComponent } from './create-or-edit-customer-modal.component';
import { HouseModalComponent } from './house-modal.component';
import { ServicesModalComponent } from './services-modal.component';
@NgModule({
  declarations: [CustomerComponent, CreateOrEditCustomerModalComponent,HouseModalComponent,ServicesModalComponent],
  imports: [AppSharedModule, CustomerRoutingModule, DevExtreemModule, MaterialModule,AdminSharedModule],
})

export class CustomerModule {}
