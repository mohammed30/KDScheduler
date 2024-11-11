import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DefaultServicesPageComponent } from './default-services.component';

const routes: Routes = [
    {
        path: '',
        component: DefaultServicesPageComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class DefaultServicesPageRoutingModule {}
