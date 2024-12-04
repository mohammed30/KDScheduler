import { NgModule } from "@angular/core";
import { AppSharedModule } from "@app/shared/app-shared.module";
import { DevExtreemModule } from "@app/shared/modules/dev-extreem.module";
import { MaterialModule } from "@app/shared/modules/material.module";
import { CustomerSummaryPopupComponent } from "../components/customer-summary-popup/customer-summary-popup.component";
import { InOfficePopupComponent } from "../components/in-office-popup/in-office-popup.component";
import { OutstandingTaskPopupComponent } from "../components/outstanding-task-popup/outstanding-task-popup.component";
import { ScheduleComponent } from "../schedule.component";
import { schedulerCommandService } from "../services/scheduler-command.service";
import { schedulerQueryService } from "../services/scheduler-query.service";
import { ScheduleRoutingModule } from "./schedule-routing.module";

@NgModule({
  providers: [schedulerQueryService, schedulerCommandService],
  declarations: [
    ScheduleComponent,
    InOfficePopupComponent,
    CustomerSummaryPopupComponent,
    OutstandingTaskPopupComponent,
  ],
  imports: [AppSharedModule, ScheduleRoutingModule, DevExtreemModule, MaterialModule],
})
export class ScheduleModule {}
