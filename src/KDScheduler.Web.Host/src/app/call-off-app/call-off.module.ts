import { NgModule, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';

// Angular Material Imports
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

// Components
import { OverviewComponent } from './components/overview/overview.component';
import { AbortVisitDialogComponent } from './components/abort-visit-dialog/abort-visit-dialog.component';
import { AbortVisitModalComponent } from './components/abort-visit-modal/abort-visit-modal.component';
import { TaskListComponent } from './components/task-list/task-list.component';
import { SidebarComponent } from './components/sidebar/sidebar.component';
import { LayoutComponent } from './components/layout/layout.component';
import { ContactsComponent } from './components/contacts/contacts.component';
import { MyNotesComponent } from './components/my-notes/my-notes.component';
import { CallOffNotesComponent } from './components/call-off-notes/call-off-notes.component';
import { ExtrasComponent } from './components/extras/extras.component';
import { OtherJobsComponent } from './components/other-jobs/other-jobs.component';
import { OtherJobDetailsComponent } from './components/other-job-details/other-job-details.component';
import { SignOffComponent } from './components/sign-off/sign-off.component';
import { CallOffComponent } from './components/call-off/call-off.component';
import { ConfirmationDialogComponent } from './components/sign-off/confirmation-dialog/confirmation-dialog.component';
import { SelectExtraPopupComponent } from './components/extras/select-extra-popup/select-extra-popup.component';
import { SelectReasonPopupComponent } from './components/extras/select-reason-popup/select-reason-popup.component';
import { EvidenceGalleryComponent } from './components/evidence-gallery/evidence-gallery.component';

// Services
import { CallOffService } from './services/call-off.service';
import { AddEditExtraComponent } from './components/extras/add-edit-extra/add-edit-extra.component';
import { SelectExtraDialogComponent } from './components/extras/select-extra-dialog/select-extra-dialog.component';

@NgModule({
  declarations: [
    OverviewComponent,
    AbortVisitDialogComponent,
    AbortVisitModalComponent,
    TaskListComponent,
    SidebarComponent,
    LayoutComponent,
    ContactsComponent,
    MyNotesComponent,
    CallOffNotesComponent,
    ExtrasComponent,
    OtherJobsComponent,
    OtherJobDetailsComponent,
    SignOffComponent,
    CallOffComponent,
    AddEditExtraComponent,
    SelectExtraDialogComponent,
    ConfirmationDialogComponent,
    SelectExtraPopupComponent,
    SelectReasonPopupComponent,
    EvidenceGalleryComponent
  ],
  imports: [
    CommonModule,
    RouterModule.forChild([
      { 
        path: '', 
        component: LayoutComponent,
        children: [
          { path: 'call-off/:id', component: CallOffComponent },
          { path: 'overview/:callref', component: OverviewComponent },
          { path: 'overview', redirectTo: 'call-off', pathMatch: 'full' },
          { path: 'contacts', component: ContactsComponent },
          { path: 'my-notes', component: MyNotesComponent },
          { path: 'call-off-notes', component: CallOffNotesComponent },
          { path: 'extras', component: ExtrasComponent },
          { path: 'extras/add', component: AddEditExtraComponent },
          { path: 'extras/edit/:extraId', component: AddEditExtraComponent },
          { path: 'other-jobs', component: OtherJobsComponent },
          { path: 'job-details/:jobId', component: OtherJobDetailsComponent },
          { path: 'other-job-details/:jobId', component: OtherJobDetailsComponent },
          { path: 'sign-off', component: SignOffComponent },
          { path: '', redirectTo: 'call-off', pathMatch: 'full' }
        ]
      }
    ]),
    FormsModule,
    ReactiveFormsModule,
    HttpClientModule,
    
    // Material Modules
    MatButtonModule,
    MatCardModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatRadioModule,
    MatSelectModule,
    MatTabsModule,
    MatTableModule,
    MatSortModule,
    MatBadgeModule,
    MatChipsModule,
    MatCheckboxModule,
    MatSnackBarModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  providers: [
    CallOffService
  ],
  exports: [
    LayoutComponent,
    SidebarComponent
  ],
  schemas: [NO_ERRORS_SCHEMA]
})
export class CallOffModule { } 