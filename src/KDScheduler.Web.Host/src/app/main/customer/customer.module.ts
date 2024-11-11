import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { CustomerPageRoutingModule } from './customer-routing.module';
import { CustomerPageComponent } from './customer.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { CreateOrEditCustomerModalComponent } from './create-or-edit-customer-modal.component';
import { HouseModalComponent } from './house-modal.component';
import { ServicesModalComponent } from './services-modal.component';
@NgModule({
  declarations: [CustomerPageComponent, CreateOrEditCustomerModalComponent,HouseModalComponent,ServicesModalComponent],
  imports: [AppSharedModule, CustomerPageRoutingModule, DevExtreemModule, MaterialModule,],
})
export class CustomerPageModule {}
