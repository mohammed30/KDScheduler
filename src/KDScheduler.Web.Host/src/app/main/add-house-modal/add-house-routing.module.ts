import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddHouseModalComponent } from './add-house-modal.component';
import { FormsModule } from '@angular/forms';
 
const routes: Routes = [
    {
        path: '',
        component: AddHouseModalComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class AddHouseRoutingModule {}

