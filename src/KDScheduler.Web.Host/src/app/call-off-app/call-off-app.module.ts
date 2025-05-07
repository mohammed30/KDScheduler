import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
// import { SelectReasonPopupComponent } from './components/extras/select-reason-popup/select-reason-popup.component';
// import { SelectExtraPopupComponent } from './components/extras/select-extra-popup/select-extra-popup.component';

@NgModule({
  declarations: [
    // SelectReasonPopupComponent
    // SelectExtraPopupComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule
  ],
  exports: [
    // SelectReasonPopupComponent
    // SelectExtraPopupComponent
  ]
})
export class CallOffAppModule { } 