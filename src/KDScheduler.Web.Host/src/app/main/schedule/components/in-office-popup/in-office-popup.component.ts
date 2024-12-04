import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-in-office-dialog',
  templateUrl: 'in-office-popup.component.html',
  styleUrls: ['in-office-popup.component.css'],
})
export class InOfficePopupComponent {
  selectedOption: string = 'available'; // Default to 'Available'

  constructor(
    public dialogRef: MatDialogRef<InOfficePopupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
  ) {}

  onCancel(): void {
    this.dialogRef.close();
  }

  onSave(): void {
    this.dialogRef.close(this.selectedOption);
  }
}
