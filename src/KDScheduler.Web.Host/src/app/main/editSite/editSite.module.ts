import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { EditSiteRoutingModule } from './editSite-routing.module';
import { EditSiteComponent } from './editSite.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
@NgModule({
  declarations: [EditSiteComponent],
  imports: [AppSharedModule, EditSiteRoutingModule, DevExtreemModule, MaterialModule,],
})
export class EditSiteModule {}
