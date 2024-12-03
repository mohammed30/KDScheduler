import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-in-office-dialog',
  templateUrl: 'In-office-dialog.component.html',
  styleUrls: ['In-office-dialog.component.css'],
})
export class InOfficeDialogComponent {
  selectedOption: string = 'available'; // Default to 'Available'

  constructor(
    public dialogRef: MatDialogRef<InOfficeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    this.dialogRef.close(this.selectedOption);
  }
}
