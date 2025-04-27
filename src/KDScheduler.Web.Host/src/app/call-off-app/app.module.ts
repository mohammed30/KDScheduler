import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { RouterModule, Routes } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

// Material Imports
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatRadioModule } from '@angular/material/radio';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';

// Components
import { AppComponent } from './app.component';

// Define components explicitly rather than importing
const SidebarComponent = () => import('./components/sidebar/sidebar.component').then(m => m.SidebarComponent);
const HeaderComponent = () => import('./components/header/header.component').then(m => m.HeaderComponent);

const routes: Routes = [
  { path: '', loadChildren: () => import('./call-off.module').then(m => m.CallOffModule) }
];

@NgModule({
  declarations: [
    // Remove AppComponent from here
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule.forRoot(routes),
    // Material modules
    MatSidenavModule,
    MatToolbarModule,
    MatIconModule,
    MatListModule,
    MatCardModule,
    MatButtonModule,
    MatDialogModule,
    MatRadioModule,
    MatBadgeModule,
    MatChipsModule,
    MatTableModule
  ],
  providers: [],
  // Remove AppComponent from bootstrap
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // Allow any web component
})
export class AppModule { } 