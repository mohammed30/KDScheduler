import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerReportPageComponent } from './customer-report.component';

const routes: Routes = [
    {
        path: '',
        component: CustomerReportPageComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class CustomerReportPageRoutingModule {}
