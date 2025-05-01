import { Component, Inject, OnInit, ViewEncapsulation } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface Extra {
  id: number;
  name: string;
}

@Component({
  selector: 'app-select-extra-dialog',
  templateUrl: './select-extra-dialog.component.html',
  styleUrls: ['./select-extra-dialog.component.scss'],
  encapsulation: ViewEncapsulation.None
})
export class SelectExtraDialogComponent implements OnInit {
  extras: Extra[] = [];
  selectedExtraId: number | null = null;
  
  constructor(
    public dialogRef: MatDialogRef<SelectExtraDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    // Mock data for extras - this would typically come from a service
    this.extras = [
      { id: 1, name: 'Day Works for Snagging / Repairs' },
      { id: 2, name: 'Expansion Joints to Garden & Boundary Walls' },
      { id: 3, name: 'Expansion Joints to house and garage' },
      { id: 4, name: 'External Work (Specify in Notes)' },
      { id: 5, name: 'Internal Work (Specify in Notes)' },
      { id: 6, name: 'Part L Work (Specify in Notes)' },
      { id: 7, name: 'Pre-Plaster Work (Specify in Notes)' },
      { id: 8, name: 'Sanitary Work (Specify in Notes)' },
      { id: 9, name: 'Firemastic' },
    ];

    // If an extra was previously selected, select it in the dialog
    if (this.data && this.data.selectedExtraId) {
      this.selectedExtraId = this.data.selectedExtraId;
    }
  }

  selectExtra(extraId: number): void {
    this.selectedExtraId = extraId;
    
    // Add a small delay to show the selection before closing
    setTimeout(() => {
      const selectedExtra = this.extras.find(e => e.id === extraId);
      if (selectedExtra) {
        this.dialogRef.close(selectedExtra);
      }
    }, 150);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
} 