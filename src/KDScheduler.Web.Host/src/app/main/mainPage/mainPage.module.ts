import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { MainPageRoutingModule } from './mainPage-routing.module';
import { MainPageComponent } from './mainPage.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { AppBsModalModule } from '@shared/common/appBsModal/app-bs-modal.module';
import { ModalModule } from 'ngx-bootstrap/modal';
import { HouseModalComponent } from '../customers/customer/house-modal.component';
import { CustomerComponent, } from '../customers/customer/customer.component';
import { EditSiteComponent } from '../editSite/editSite.component';
import { CustomerRoutingModule } from '../customers/customer/customer-routing.module';
import { CustomerModule } from '../customers/customer/customer.module';

@NgModule({
  declarations: [MainPageComponent
   
  ],
  imports: [AppSharedModule, MainPageRoutingModule, DevExtreemModule, MaterialModule, AppBsModalModule, AdminSharedModule, ModalModule.forRoot(), CustomerModule],
})
export class MainPageModule {}
