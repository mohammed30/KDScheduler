import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { ColoursPageRoutingModule } from './colours-routing.module';
import { ColoursPageComponent } from './colours.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
@NgModule({
  declarations: [ColoursPageComponent],
  imports: [AppSharedModule, ColoursPageRoutingModule, DevExtreemModule, MaterialModule,],
})
export class ColoursPageModule {}
