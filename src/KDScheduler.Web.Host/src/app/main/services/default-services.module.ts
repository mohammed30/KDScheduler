import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { DefaultServicesPageRoutingModule } from './default-services-routing.module';
import { DefaultServicesPageComponent } from './default-services.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { SubServicesModalComponent } from './sub-services-modal.component';
@NgModule({
  declarations: [DefaultServicesPageComponent,SubServicesModalComponent],
  imports: [AppSharedModule, DefaultServicesPageRoutingModule, DevExtreemModule, MaterialModule,],
})
export class DefaultServicesPageModule {}
