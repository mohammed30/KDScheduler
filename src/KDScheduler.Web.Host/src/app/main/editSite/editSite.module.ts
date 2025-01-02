import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { EditSiteRoutingModule } from './editSite-routing.module';
import { EditSiteComponent } from './editSite.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { MeetingPageComponent } from '../meeting/meeting.component';
import { CustomerComponent  } from    '../customers/customer/customer.component';
import { CreateOrEditCustomerModalComponent } from '../customers/customer/create-or-edit-customer-modal.component';
import { ServicesModalComponent } from '../customers/customer/services-modal.component';
import { HouseModalComponent } from '../customers/customer/house-modal.component';
import { ScheduleModule } from '../schedule/modules/schedule.module';

@NgModule({
  declarations: [EditSiteComponent,MeetingPageComponent,CustomerComponent,CreateOrEditCustomerModalComponent,ServicesModalComponent,HouseModalComponent],
  imports: [AppSharedModule, EditSiteRoutingModule, DevExtreemModule, MaterialModule,ScheduleModule],
})
export class EditSiteModule {}
