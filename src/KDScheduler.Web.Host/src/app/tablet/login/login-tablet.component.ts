import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router } from '@angular/router';
import { LoginService } from '@account/login/login.service';
import { AuthenticateModel } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-login-tablet',
  templateUrl: './login-tablet.component.html',
  styleUrls: ['./login-tablet.component.css']
})
export class LoginTabletComponent extends AppComponentBase implements OnInit {
  submitting = false;
  username = '';
  password = '';
  
  constructor(
    injector: Injector,
    private router: Router,
    public loginService: LoginService
  ) {
    super(injector);
  }

  ngOnInit(): void {
    // Initialize the login service
    this.loginService.init();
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
} 