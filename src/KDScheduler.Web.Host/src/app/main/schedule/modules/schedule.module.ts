import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { ScheduleComponent } from '../schedule.component';
import { ScheduleRoutingModule } from './schedule-routing.module';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { schedulerQueryService } from '../services/scheduler-query.service';
import { schedulerCommandService } from '../services/scheduler-command.service';

@NgModule({
  providers: [schedulerQueryService,schedulerCommandService],
  declarations: [ScheduleComponent],
  imports: [AppSharedModule, ScheduleRoutingModule, DevExtreemModule, MaterialModule],
})
export class ScheduleModule {}
