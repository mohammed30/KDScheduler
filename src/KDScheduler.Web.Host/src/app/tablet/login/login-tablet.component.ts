import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router } from '@angular/router';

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
    private router: Router
  ) {
    super(injector);
  }

  ngOnInit(): void {
    // Initialization logic here
  }

  login(): void {
    if (!this.username || !this.password) {
      this.message.error('Please enter username and password');
      return;
    }
    
    // Static credentials check
    if (this.username !== 'admin' || this.password !== '123qwe') {
      this.message.error('Invalid credentials. Please try with username: admin, password: 123qwe');
      return;
    }
    
    this.submitting = true;
    
    // Simulate login success with static credentials
    setTimeout(() => {
      this.notify.success('Login successful!');
      
      // Check current URL to determine correct navigation
      const currentUrl = window.location.pathname;
      if (currentUrl.includes('/tablet-login')) {
        // If we're at the root tablet-login path
        this.router.navigate(['/tablet/main']);
      } else {
        // If we're inside the tablet module
        this.router.navigate(['/main']);
      }
      
      this.submitting = false;
    }, 800);
  }
} 