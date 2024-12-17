import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { SiteRoutingModule } from './site-routing.module';
import { SiteComponent } from './site.component';
import { CreateOrEditSiteModalComponent } from './create-or-edit-site-modal.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';

@NgModule({
  declarations: [SiteComponent, CreateOrEditSiteModalComponent],
  imports: [AppSharedModule, SiteRoutingModule, AdminSharedModule,DevExtreemModule],
})
export class SiteModule {}
