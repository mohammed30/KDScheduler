import { NgModule } from '@angular/core';
import { AdminSharedModule } from '@app/admin/shared/admin-shared.module';
import { AppSharedModule } from '@app/shared/app-shared.module';
import { EditSiteRoutingModule } from './editSite-routing.module';
import { EditSiteComponent } from './editSite.component';
import { DevExtreemModule } from '@app/shared/modules/dev-extreem.module';
import { MaterialModule } from '@app/shared/modules/material.module';
import { MeetingPageComponent } from '../meeting/meeting.component';
import { CustomerComponent  } from    '../customers/customer/customer.component';
import { CreateOrEditCustomerModalComponent } from '../customers/customer/create-or-edit-customer-modal.component';
import { ServicesModalComponent } from '../customers/customer/services-modal.component';
import { HouseModalComponent } from '../customers/customer/house-modal.component';
import { ScheduleModule } from '../schedule/modules/schedule.module';
import { custom } from '@node_modules/devextreme/ui/dialog';
import { CustomerRoutingModule } from '../customers/customer/customer-routing.module';
import { CustomerModule } from '../customers/customer/customer.module';
import { MeetingPageModule } from '../meeting/meeting.module';
import { EditOrAddVisitComponent } from './edit-or-add-visit/edit-or-add-visit.component';
import { AuditLogPopupComponent } from './components/audit-log-popup/audit-log-popup.component';
import { AddEditPlotComponent } from './components/add-new-plot/add-edit-plot.component';
import { AddSnagComponent } from './components/add-snag/add-snag.component';
import { EditSnagComponent } from './components/edit-deleted-snag/edit-snag.component';
import { AuditLogSitePopupComponent } from './components/audit-log-site-popup/audit-log-site-popup.component';
import { VariationRulesComponent } from './components/app-variation-rules/variation-rules.component';
import { AdminSiteNotesComponent } from './components/Admin-site-notes/admin-site-notes.component';
import { AuditLogCalloffPopupComponent } from './components/audit-log-calloff-popup/audit-log-calloff-popup.component';
import { CreateReminderComponent } from './components/create-reminder/create-reminder.component';
import { EditCallOffSiteComponent } from './components/edit-call-off-site/edit-call-off-site.component';
import { CallOffColorSiteComponent } from './components/call-off-color-site/call-off-color.component';
import { DeletedCalloffsComponent } from './components/deleted-calloffs/deleted-calloffs.component';
import { EditMeetingCallOffSiteComponent } from './components/edit-meeting-call-off/edit-meeting-call-off.component';
import { EditSnagPopupComponent } from './components/edit-snag/edit-snag-popup.component';
import { MainGridComponent } from './components/mainGrid-popup/mainGrid-popup.component';
import { AdminCalloffNotesComponent } from './components/admin-calloff-notes/admin-calloff-notes.component';
import { CreateCalloffComponent } from './components/create-calloff/create-calloff.component';
import { colorServiceComponent } from './components/color-service-popup/color-service-popup.component';
import { AddServiceMultiPlotsComponent } from './components/add-service-multiPlots/add-service-multiPlots.component';



@NgModule({
  declarations: [EditSiteComponent,EditOrAddVisitComponent,EditSnagComponent,AuditLogPopupComponent,AddEditPlotComponent,AddSnagComponent,AuditLogSitePopupComponent
    ,AddServiceMultiPlotsComponent,colorServiceComponent,CreateCalloffComponent,AdminCalloffNotesComponent,MainGridComponent,EditSnagPopupComponent,EditMeetingCallOffSiteComponent,DeletedCalloffsComponent,VariationRulesComponent,AdminSiteNotesComponent,AuditLogCalloffPopupComponent,CreateReminderComponent,EditCallOffSiteComponent,CallOffColorSiteComponent],
  imports: [AppSharedModule, EditSiteRoutingModule, DevExtreemModule, MaterialModule,CustomerRoutingModule,CustomerModule,MeetingPageModule,ScheduleModule],
})
export class EditSiteModule {}
