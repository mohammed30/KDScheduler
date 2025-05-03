import { Component, Injector, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router } from '@angular/router';
import { LoginService } from '@account/login/login.service';
import { AuthenticateModel, IsTenantAvailableInput, TenantAvailabilityState } from '@shared/service-proxies/service-proxies';
import { AccountServiceProxy } from '@shared/service-proxies/service-proxies';
import { finalize } from 'rxjs/operators';
import { TabletTenantChangeModalComponent } from './tenant-change-modal.component';

// Declare the abp global object for TypeScript
declare const abp: any;

@Component({
  selector: 'app-login-tablet',
  templateUrl: './login-tablet.component.html',
  styleUrls: ['./login-tablet.component.css']
})
export class LoginTabletComponent extends AppComponentBase implements OnInit {
  @ViewChild('tenantChangeModal', { static: true }) tenantChangeModal: TabletTenantChangeModalComponent;
  
  submitting = false;
  username = '';
  password = '';
  defaultTenantId = 1; // Store the default tenant ID
  
  // Tenant info properties
  tenancyName = '';
  isTenantSelectorVisible = true;
  
  // Property to check if multi-tenancy is enabled
  get multiTenancyEnabled(): boolean {
    return abp.multiTenancy.isEnabled;
  }
  
  constructor(
    injector: Injector,
    private router: Router,
    public loginService: LoginService,
    private _accountService: AccountServiceProxy
  ) {
    super(injector);
  }

  ngOnInit(): void {
    // Initialize the login service
    this.loginService.init();
    
    // Check if tenant is already set (from cookie)
    const currentTenantId = abp.multiTenancy.getTenantIdCookie();
    
    if (this.appSession.tenant) {
      this.tenancyName = this.appSession.tenant.tenancyName;
    } else if (currentTenantId === 1) {
      // Default tenant
      this.tenancyName = 'Default';
    } else {
      this.tenancyName = '';
    }
    
    // If no tenant is selected, default to tenant id 1 (Default)
    if (currentTenantId === null || currentTenantId === undefined) {
      abp.multiTenancy.setTenantIdCookie(1); // Default tenant
    }
  }

  login(): void {
    if (!this.username || !this.password) {
      this.message.error('Please enter username and password');
      return;
    }
    
    this.submitting = true;
    this.showMainSpinner();
    
    // Use the same authentication model and service as the regular login
    this.loginService.authenticateModel = new AuthenticateModel();
    this.loginService.authenticateModel.userNameOrEmailAddress = this.username;
    this.loginService.authenticateModel.password = this.password;
    this.loginService.authenticateModel.rememberClient = this.loginService.rememberMe;
    
    this.loginService.authenticate(
      () => {
        this.submitting = false;
        this.hideMainSpinner();
      },
      this.getTabletRedirectUrl(),
      null // No captcha response for tablet login
    );
  }

  private getTabletRedirectUrl(): string {
    // Determine the correct redirect URL for tablet login
    const currentUrl = window.location.pathname;
    if (currentUrl.includes('/tablet-login')) {
      return '/tablet/main';
    } else {
      return '/main';
    }
  }
  
  showTenantChangeModal(): void {
    this.tenantChangeModal.show(this.tenancyName);
    
    // After the modal is shown, we should update the UI when the modal is closed
    setTimeout(() => {
      // Listen for tenant changes and update the UI
      const currentTenantId = abp.multiTenancy.getTenantIdCookie();
      if (this.appSession.tenant) {
        this.tenancyName = this.appSession.tenant.tenancyName;
      } else if (currentTenantId === 1) {
        // Default tenant
        this.tenancyName = 'Default';
      } else {
        this.tenancyName = '';
      }
    }, 500);
  }
  
  // Compare function for ngModel to properly compare tenant objects
  compareTenants(tenant1: any, tenant2: any): boolean {
    return tenant1 && tenant2 ? tenant1.id === tenant2.id : tenant1 === tenant2;
  }
} 