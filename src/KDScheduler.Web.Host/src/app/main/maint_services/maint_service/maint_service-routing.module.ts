import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { Maint_serviceComponent } from './maint_service.component';

const routes: Routes = [
  {
    path: '',
    component: Maint_serviceComponent,
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class Maint_serviceRoutingModule {}
