import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';

@NgModule({
  imports: [
    RouterModule.forChild([
      {
        path: '',
        children: [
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
          },
          { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
          { path: '**', redirectTo: 'dashboard' },
        ],
      },
    ]),
  ],
  exports: [RouterModule],
})
export class MainRoutingModule {}
