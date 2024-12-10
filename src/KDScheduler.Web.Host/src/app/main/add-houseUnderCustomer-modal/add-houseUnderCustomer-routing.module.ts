import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AddHouseUnderCustomerModalComponent } from './add-houseUnderCustomer-modal.component';
import { FormsModule } from '@angular/forms';
 
const routes: Routes = [
    {
        path: '',
        component: AddHouseUnderCustomerModalComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class AddHouseUnderCustomerModalComponentRoutingModule {}

