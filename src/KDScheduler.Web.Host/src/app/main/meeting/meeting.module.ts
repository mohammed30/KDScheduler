import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { MeetingPageRoutingModule } from './meeting-routing.module';
import { MeetingPageComponent } from './meeting.component';

import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
@NgModule({
  declarations: [MeetingPageComponent],
  imports: [ MeetingPageRoutingModule,AdminSharedModule, DevExtreemModule],
  exports: [MeetingPageComponent],
})
export class MeetingPageModule {}
 