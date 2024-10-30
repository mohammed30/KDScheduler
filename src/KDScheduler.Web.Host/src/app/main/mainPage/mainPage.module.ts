import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { MainPageRoutingModule } from './mainPage-routing.module';
import { MainPageComponent } from './mainPage.component';
import { CustomizableDashboardModule } from '@app/shared/common/customizable-dashboard/customizable-dashboard.module';

@NgModule({
  declarations: [MainPageComponent],
  imports: [AppSharedModule, AdminSharedModule, MainPageRoutingModule, CustomizableDashboardModule],
})
export class MainPageModule {}
