import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

// Import the ExampleParentComponent
import { ExampleParentComponent } from './example-parent.component';

// Import the module that contains the CallOffDetailComponent
import { TabletModule } from './tablet/tablet.module';

@NgModule({
  declarations: [
    ExampleParentComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    TabletModule // This module should export the CallOffDetailComponent
  ],
  exports: [
    ExampleParentComponent
  ]
})
export class ExampleModule { } 