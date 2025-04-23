import { NgModule } from '@angular/core';
import {
  NavigationEnd,
  NavigationStart,
  RouteConfigLoadEnd,
  RouteConfigLoadStart,
  Router,
  RouterModule,
} from '@angular/router';
import { AppComponent } from './app.component';
import { AppRouteGuard } from './shared/common/auth/auth-route-guard';
import { NotificationsComponent } from './shared/layout/notifications/notifications.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { LoginTabletComponent } from './tablet/login/login-tablet.component';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: 'tablet-login',
        component: LoginTabletComponent,
      },
      {
        path: 'tablet',
        loadChildren: () => import('app/tablet/tablet.module').then((m) => m.TabletModule),
      },
      {
        path: 'app',
        component: AppComponent,
        canActivate: [AppRouteGuard],
        canActivateChild: [AppRouteGuard],
        children: [
          {
            path: '',
            children: [
              { path: 'notifications', component: NotificationsComponent },
              { path: '', redirectTo: '/app/main/dashboard', pathMatch: 'full' },
            ],
          },
          {
            path: 'main',
            loadChildren: () => import('app/main/main.module').then((m) => m.MainModule), //Lazy load main module
            data: { preload: true },
          },
          {
            path: 'admin',
            loadChildren: () => import('app/admin/admin.module').then((m) => m.AdminModule), //Lazy load admin module
            data: { preload: true },
            canLoad: [AppRouteGuard],
          },
          {
            path: '**',
            redirectTo: 'notifications',
          },
        ],
      },
    ]),
  ],
  exports: [RouterModule],
})
export class AppRoutingModule {
  constructor(
    private router: Router,
    private spinnerService: NgxSpinnerService,
  ) {
    router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        spinnerService.show();
      }

      if (event instanceof NavigationEnd) {
        document.querySelector('meta[property=og\\:url').setAttribute('content', window.location.href);
        spinnerService.hide();
      }
    });
  }
}
