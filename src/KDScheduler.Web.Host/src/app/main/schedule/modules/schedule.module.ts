import { NgModule } from '@angular/core';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { CustomerSummaryPopupComponent } from '../components/customer-summary-popup/customer-summary-popup.component';
import { InOfficePopupComponent } from '../components/in-office-popup/in-office-popup.component';
import { OutstandingTaskPopupComponent } from '../components/outstanding-task-popup/outstanding-task-popup.component';
import { ScheduleComponent } from '../schedule.component';
import { schedulerCommandService } from '../services/scheduler-command.service';
import { schedulerQueryService } from '../services/scheduler-query.service';
import { ScheduleRoutingModule } from './schedule-routing.module';
import { ScheduleSearchInputsComponent } from '../components/schedule-search-inputs/schedule-search-inputs.component';
import { DeletedCalloffsComponent } from '../components/deleted-calloffs/deleted-calloffs.component';
import { AuditLogPopupComponent } from '../components/audit-log-popup/audit-log-popup.component';
import { EditCallOffComponent } from '../components/edit-call-off/edit-call-off.component';
import { EditMeetingCallOffComponent } from '../components/edit-meeting-call-off/edit-meeting-call-off.component';
import { AdminCalloffNotesComponent } from '../components/admin-calloff-notes/admin-calloff-notes.component';
import { MoreDetailForCallOffComponent } from '../components/more-detail-for-callOff/more-detail-for-callOff.component';
import { EditOrAddSnagCalloffComponent } from '../components/edit-or-add-snag-calloff/edit-or-add-snag-calloff.component';
import { ConfirmationPopupComponent } from '../components/confirmation-popup/confirmation-popup.component';
import { CallOffColorComponent } from '../components/call-off-color/call-off-color.component';
import { SchedulerUtilitiesService } from '../services/scheduler-utilities.service';
import { SchedulerContextMenuService } from '../services/scheduler-context-menu.service';
import { SchedulerMapperService } from '../services/scheduler-mapper.service';
import { SchedulerAccordionComponent } from '../components/scheduler-accordion/scheduler-accordion.component';

@NgModule({
  providers: [
    schedulerQueryService,
    SchedulerMapperService,
    schedulerCommandService,
    SchedulerUtilitiesService,
    SchedulerContextMenuService,
  ],
  declarations: [
    ScheduleComponent,
    EditCallOffComponent,
    CallOffColorComponent,
    InOfficePopupComponent,
    AuditLogPopupComponent,
    DeletedCalloffsComponent,
    AdminCalloffNotesComponent,
    ConfirmationPopupComponent,
    EditMeetingCallOffComponent,
    SchedulerAccordionComponent,
    ScheduleSearchInputsComponent,
    MoreDetailForCallOffComponent,
    CustomerSummaryPopupComponent,
    OutstandingTaskPopupComponent,
    EditOrAddSnagCalloffComponent,
  ],
  imports: [AppSharedModule, ScheduleRoutingModule, DevExtreemModule, MaterialModule],
  exports: [EditOrAddSnagCalloffComponent, DeletedCalloffsComponent],
})
export class ScheduleModule {}
