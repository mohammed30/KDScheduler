import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { ColoursRoutingModule } from './colours-routing.module';
import { ColoursComponent } from './colours.component';
import { CreateOrEditColoursModalComponent } from './create-or-edit-colours-modal.component';

@NgModule({
  declarations: [ColoursComponent, CreateOrEditColoursModalComponent],
  imports: [AppSharedModule, ColoursRoutingModule, AdminSharedModule],
})
export class ColoursModule {}
