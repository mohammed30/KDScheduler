import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-abort-visit-modal',
  templateUrl: './abort-visit-modal.component.html',
  styleUrls: ['./abort-visit-modal.component.css']
})
export class AbortVisitModalComponent {
  selectedReason: string = '';
  
  abortReasons: string[] = [
    'Weather',
    'Can\'t Reach',
    'Not Enough Time',
    'Illness/Emergency',
    'Other Traders in Plot',
    'Other - State Reason in Notes',
    'Office/Staff Error',
    'Don\'t do on this site',
    'Large Gaps',
    'Customer Not In',
    'No Keys',
    'Not Ready',
    'Not Fitted (State what in notes if necessary)',
    'Scaffold in way',
    'Scaffold Dropped',
    'Ground Works',
    'Tapes On',
    'Jet Washing',
    'Not Clean',
    'Already Done'
  ];
  
  constructor(
    public dialogRef: MatDialogRef<AbortVisitModalComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}
  
  onCancelClick(): void {
    this.dialogRef.close();
  }
  
  onConfirmClick(): void {
    this.dialogRef.close(this.selectedReason);
  }
} 