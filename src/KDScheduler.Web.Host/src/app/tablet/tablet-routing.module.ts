import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginTabletComponent } from './login/login-tablet.component';
import { MainComponent } from './main/main.component';
import { JobDetailsComponent } from './job-details/job-details.component';
import { CallOffDetailComponent } from './call-off-detail/call-off-detail.component';
import { PlotServiceDetailsComponent } from './plot-service-details/plot-service-details.component';
import { PlotDetailsComponent } from './plot-details/plot-details.component';

const routes: Routes = [
  { path: '', component: LoginTabletComponent },
  { path: 'main', component: MainComponent },
  { path: 'job/:type/:id', component: JobDetailsComponent },
  { path: 'job-details/:id', component: JobDetailsComponent },
  { path: 'call-offs/:id', component: CallOffDetailComponent },
  { path: 'plot-service-details/:siteId/:plotId', component: PlotServiceDetailsComponent },
  { path: 'call-offs/:callOffId/plots/:plotId', component: PlotDetailsComponent },
  { path: 'call-offs/:callOffId/plots/:plotId/services/:serviceName', component: PlotServiceDetailsComponent },
  { path: 'call-offs', redirectTo: 'main', pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TabletRoutingModule { } 