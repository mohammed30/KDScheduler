import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { NotificationsPageRoutingModule } from './notifications-routing.module';
import { NotificationsPageComponent } from './notifications.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
@NgModule({
  declarations: [NotificationsPageComponent],
  imports: [AppSharedModule, NotificationsPageRoutingModule, DevExtreemModule, MaterialModule,],
})
export class NotificationsPageModule {}
