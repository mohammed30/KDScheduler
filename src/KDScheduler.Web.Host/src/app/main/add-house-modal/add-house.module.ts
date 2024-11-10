import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AddHouseRoutingModule } from './add-house-routing.module.js';
import { AddHouseModalComponent } from './add-house-modal.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalModule } from 'ngx-bootstrap/modal';

@NgModule({
  declarations: [AddHouseModalComponent],
  imports: [AppSharedModule, AddHouseRoutingModule, DevExtreemModule, MaterialModule,FormsModule,CommonModule,ModalModule.forRoot(),
  ]
})
export class EditSiteModule {}
