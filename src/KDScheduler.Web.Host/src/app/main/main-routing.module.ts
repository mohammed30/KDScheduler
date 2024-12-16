import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [
    // RouterModule.forChild([
    //   {
    //     path: '',
    //     children: [
    //       {
    //         path: 'dashboard',
    //         loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
    //         data: { permission: 'Pages.Tenant.Dashboard' },
    //         },
    //         {
    //             path: 'mainPage',
    //             loadChildren: () => import('./mainPage/mainPage.module').then((m) => m.MainPageModule),
                
    //         },
    //         {
    //             path: 'editSite',
    //             loadChildren: () => import('./editSite/editSite.module').then((m) => m.EditSiteModule),

    //         },
    //       {
    //         path: 'schedule',
    //         loadChildren: () => import('./schedule/modules/schedule.module').then((m) => m.ScheduleModule),
    //         data: { permission: 'Pages.Calloff' },
    //       },
    //       {
    //         path: 'meeting',
    //         loadChildren: () => import('./meeting/meeting.module').then((m) => m.MeetingPageModule),
    //       },
    //       {
    //         path: 'customer',
    //         loadChildren: () => import('./customer/customer.module').then((m) => m.CustomerPageModule),
    //       },
    //       {
    //         path: 'notifications',
    //         loadChildren: () => import('./notifications/notifications.module').then((m) => m.NotificationsPageModule),
    //       },
    //       {
    //         path: 'services',
    //         loadChildren: () => import('./services/default-services.module').then((m) => m.DefaultServicesPageModule),
    //       },
    //       {
    //         path: 'colours',
    //         loadChildren: () => import('./colours/colours.module').then((m) => m.ColoursPageModule),
    //       },
    //       { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    //       { path: '**', redirectTo: 'dashboard' },
    //       // { path: '', redirectTo: 'mainPage', pathMatch: 'full' },
    //       // { path: '**', redirectTo: 'mainPage' },
    //     ],
    //   },
    // ]),
    RouterModule.forChild([
      {
        path: '',
        children: [
          {
            path: 'mainPage',
            loadChildren: () => import('./mainPage/mainPage.module').then((m) => m.MainPageModule),
          },
          {
            // path: 'editSite/:siteId',
            // loadChildren: () => import('./editSite/editSite.module').then((m) => m.EditSiteModule),
            path: 'editSite',
            loadChildren: () => import('./editSite/editSite.module').then((m) => m.EditSiteModule),
          },
          {
            path: 'schedule',
            loadChildren: () => import('./schedule/modules/schedule.module').then((m) => m.ScheduleModule),
            data: { permission: 'Pages.Calloff' },
          },
          {
            path: 'meeting',
            loadChildren: () => import('./meeting/meeting.module').then((m) => m.MeetingPageModule),
          },
          {
            path: 'customer',
            loadChildren: () => import('./customer/customer.module').then((m) => m.CustomerPageModule),
          },
          {
            path: 'notifications',
            loadChildren: () => import('./notifications/notifications.module').then((m) => m.NotificationsPageModule),
          },
          {
            path: 'services',
            loadChildren: () => import('./services/default-services.module').then((m) => m.DefaultServicesPageModule),
          },
          {
            path: 'colours',
            loadChildren: () => import('./colours/colours.module').then((m) => m.ColoursPageModule),
          },
          // Set mainPage as the default route
          { path: '', redirectTo: 'mainPage', pathMatch: 'full' },
          { path: '**', redirectTo: 'mainPage' }, // Redirect any unknown routes to mainPage
        ],
      },
    ]),
  ],
  exports: [RouterModule],
})
export class MainRoutingModule {}
