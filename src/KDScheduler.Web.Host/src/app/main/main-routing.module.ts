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
                        path: 'customers/customer',
                        loadChildren: () => import('./customers/customer/customer.module').then(m => m.CustomerModule),
                        data: { permission: 'Pages.Customer' }
                    },
                
                    
                    {
                        path: 'reminder/reminders',
                        loadChildren: () => import('./reminder/reminders/reminders.module').then(m => m.RemindersModule),
                        data: { permission: 'Pages.Reminders' }
                    },
                
                    
                    {
                        path: 'sites/site',
                        loadChildren: () => import('./sites/site/site.module').then(m => m.SiteModule),
                        data: { permission: 'Pages.Site' }
                    },
                
                    
                   
                    
                    {
                        path: 'colour/colours',
                        loadChildren: () => import('./colour/colours/colours.module').then(m => m.ColoursModule),
                        data: { permission: 'Pages.Colours' }
                    },
                
                    
                    {
                        path: 'maint_services/maint_service',
                        loadChildren: () => import('./maint_services/maint_service/maint_service.module').then(m => m.Maint_serviceModule),
                        data: { permission: 'Pages.Maint_service' }
                    },
                
          {
            path: 'dashboard',
            loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
            data: { permission: 'Pages.Tenant.Dashboard' },
            },
            {
                path: 'mainPage',
                loadChildren: () => import('./mainPage/mainPage.module').then((m) => m.MainPageModule),
                
            },
            {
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
