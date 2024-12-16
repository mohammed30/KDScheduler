import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditSiteComponent } from './editSite.component';

const routes: Routes = [
    {
        path: '',
        component: EditSiteComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class EditSiteRoutingModule {} // Ensure this is exported
