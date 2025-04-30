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
import { PlotServiceDetailsComponent } from './plot-service-details/plot-service-details.component';
import { PlotDetailsComponent } from './plot-details/plot-details.component';
import { LoginService } from '@account/login/login.service';
import { AbpModule } from 'abp-ng2-module';
import { OAuthModule } from 'angular-oauth2-oidc';
import { AppCommonModule } from '@app/shared/common/app-common.module';
import { HttpClientModule, HttpClientJsonpModule } from '@angular/common/http';
import { ServiceProxyModule } from '@shared/service-proxies/service-proxy.module';
import { UtilsModule } from '@shared/utils/utils.module';
import { NgxSpinnerModule } from 'ngx-spinner';
import { LocalStorageService } from '@shared/utils/local-storage.service';
import { ScriptLoaderService } from '@shared/utils/script-loader.service';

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
    CallOffDetailComponent,
    PlotServiceDetailsComponent,
    PlotDetailsComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    HttpClientModule,
    HttpClientJsonpModule,
    TabletRoutingModule,
    DxButtonModule,
    DxTextBoxModule,
    DxTabsModule,
    AbpModule,
    OAuthModule.forRoot(),
    AppCommonModule,
    ServiceProxyModule,
    UtilsModule,
    NgxSpinnerModule,
    
    // Material modules
    MatIconModule,
    MatListModule,
    
    // Import call-off module for sidebar component
    CallOffModule
  ],
  providers: [
    LoginService,
    LocalStorageService,
    ScriptLoaderService
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
})
export class TabletModule { } 