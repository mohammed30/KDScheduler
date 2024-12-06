import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { RemindersRoutingModule } from './reminders-routing.module';
import { RemindersComponent } from './reminders.component';
import { CreateOrEditRemindersModalComponent } from './create-or-edit-reminders-modal.component';

@NgModule({
  declarations: [RemindersComponent, CreateOrEditRemindersModalComponent],
  imports: [AppSharedModule, RemindersRoutingModule, AdminSharedModule],
})
export class RemindersModule {}
