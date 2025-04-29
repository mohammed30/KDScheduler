import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { AddEditExtraComponent } from './add-edit-extra/add-edit-extra.component';

@Component({
  selector: 'app-extras',
  templateUrl: './extras.component.html',
  styleUrls: ['./extras.component.scss']
})
export class ExtrasComponent implements OnInit {
  callOffId: string;
  loading = true;
  error: string = null;
  extras: any[] = [];
  popupVisible = false;

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private dialog: MatDialog
  ) {}

  onAddExtra(): void {
    const dialogConfig = new MatDialogConfig();
    
    dialogConfig.disableClose = true;
    dialogConfig.autoFocus = true;
    dialogConfig.width = '600px';
    dialogConfig.maxWidth = '90vw';
    dialogConfig.maxHeight = '80vh';
    dialogConfig.panelClass = 'center-dialog';
    dialogConfig.data = {};
    
    // Use Angular Material's built-in centering
    // Setting position to null will use default centering behavior
    dialogConfig.position = undefined;

    const dialogRef = this.dialog.open(AddEditExtraComponent, dialogConfig);

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('Extra added:', result);
        // Here you would normally save the extra to your service
        // For now, we'll just push it to the extras array as an example
        this.extras.push({
          id: this.extras.length + 1,
          name: result.extraName || 'New Extra',
          description: result.extraDetails || '',
          price: 0, // Add actual price calculation if needed
          selected: true
        });
      }
    });
  }
  
  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    
    if (this.callOffId) {
      this.loadExtras();
    }
  }

  loadExtras(): void {
    this.loading = true;
    // Load extras from service
    // For now, set some dummy data
    this.extras = [
      { 
        id: 1, 
        name: 'Additional Inspection',
        description: 'Complete a thorough inspection of the property', 
        price: 75.00,
        selected: false
      },
      { 
        id: 2, 
        name: 'Emergency Callout',
        description: 'Additional fee for emergency service', 
        price: 100.00,
        selected: false
      },
      { 
        id: 3, 
        name: 'Extended Warranty',
        description: 'Provide extended warranty on parts and labor', 
        price: 50.00,
        selected: false
      }
    ];
    this.loading = false;
  }

  toggleExtra(extra: any): void {
    extra.selected = !extra.selected;
  }

  getTotalPrice(): number {
    return this.extras
      .filter(extra => extra.selected)
      .reduce((sum, extra) => sum + extra.price, 0);
  }

  saveExtras(): void {
    const selectedExtras = this.extras.filter(extra => extra.selected);
    console.log('Saving selected extras:', selectedExtras);
    // Here we would send to the service
  }
} 