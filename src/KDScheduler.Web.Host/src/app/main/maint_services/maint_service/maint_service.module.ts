import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { Maint_serviceRoutingModule } from './maint_service-routing.module';
import { Maint_serviceComponent } from './maint_service.component';
import { CreateOrEditMaint_serviceModalComponent } from './create-or-edit-maint_service-modal.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';

@NgModule({
  declarations: [Maint_serviceComponent, CreateOrEditMaint_serviceModalComponent],
  imports: [AppSharedModule, Maint_serviceRoutingModule, AdminSharedModule,DevExtreemModule],
})
export class Maint_serviceModule {}
