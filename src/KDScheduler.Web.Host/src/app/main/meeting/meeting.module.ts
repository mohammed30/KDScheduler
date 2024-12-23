import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { MeetingPageRoutingModule } from './meeting-routing.module';
import { MeetingPageComponent } from './meeting.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
@NgModule({
  declarations: [MeetingPageComponent],
  imports: [AppSharedModule, MeetingPageRoutingModule,AdminSharedModule, DevExtreemModule],
})
export class MeetingPageModule {}
 