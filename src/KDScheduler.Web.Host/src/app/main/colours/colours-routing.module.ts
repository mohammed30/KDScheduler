import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ColoursPageComponent } from './colours.component';

const routes: Routes = [
    {
        path: '',
        component: ColoursPageComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class ColoursPageRoutingModule {}
