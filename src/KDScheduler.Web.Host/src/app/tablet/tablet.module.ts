import { NgModule, CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { 
  DxButtonModule, 
  DxTextBoxModule, 
  DxTabsModule 
} from 'devextreme-angular';

import { TabletRoutingModule } from './tablet-routing.module';
import { LoginTabletComponent } from './login/login-tablet.component';
import { MainComponent } from './main/main.component';
import { JobDetailsComponent } from './job-details/job-details.component';
import { ReplacePipe } from './shared/replace.pipe';
import { CallOffDetailComponent } from './call-off-detail/call-off-detail.component';

// Material Modules needed for sidebar
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';

// Import from call-off-app module
import { CallOffModule } from '../call-off-app/call-off.module';

@NgModule({
  declarations: [
    LoginTabletComponent,
    MainComponent,
    JobDetailsComponent,
    ReplacePipe,
    CallOffDetailComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    TabletRoutingModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTabsModule,
    
    // Material modules
    MatIconModule,
    MatListModule,
    
    // Import call-off module for sidebar component
    CallOffModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
})
export class TabletModule { } 