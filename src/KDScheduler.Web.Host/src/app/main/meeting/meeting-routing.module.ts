import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { MeetingPageComponent } from './meeting.component';

const routes: Routes = [
    {
        path: '',
        component: MeetingPageComponent,
        pathMatch: 'full',
    },
];

@NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
})
export class MeetingPageRoutingModule {}
