import { Component, Inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

export interface ExtraData {
  plotNumber?: string;
  metresUsed?: string;
  extraDetails?: string;
  extraId?: number;
  extraName?: string;
  reasonId?: number;
  reasonName?: string;
}

@Component({
  selector: 'app-add-edit-extra',
  templateUrl: './add-edit-extra.component.html',
  styleUrls: ['./add-edit-extra.component.css']
})
export class AddEditExtraComponent {
  extraForm: FormGroup;
  photoCount = 0;
  selectedExtra: { id: number; name: string } | null = null;
  selectedReason: { id: number; name: string } | null = null;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private dialogRef: MatDialogRef<AddEditExtraComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ExtraData
  ) {
    this.extraForm = this.fb.group({
      plotNumber: [data?.plotNumber || '', Validators.required],
      metresUsed: [data?.metresUsed || ''],
      extraDetails: [data?.extraDetails || '', Validators.required],
      extraId: [data?.extraId || null],
      extraName: [data?.extraName || ''],
      reasonId: [data?.reasonId || null],
      reasonName: [data?.reasonName || ''],
    });

    if (data?.extraId) {
      this.selectedExtra = { id: data.extraId, name: data.extraName || '' };
    }
    
    if (data?.reasonId) {
      this.selectedReason = { id: data.reasonId, name: data.reasonName || '' };
    }
  }

  selectExtra() {
    // This would typically open a dialog to select an extra from a list
    // For now, we'll simulate setting an extra
    this.selectedExtra = { id: 1, name: 'Sample Extra' };
    this.extraForm.patchValue({
      extraId: this.selectedExtra.id,
      extraName: this.selectedExtra.name
    });
  }
  
  selectReason() {
    // This would typically open a dialog to select a reason from a list
    // For now, we'll simulate setting a reason
    this.selectedReason = { id: 1, name: 'Sample Reason' };
    this.extraForm.patchValue({
      reasonId: this.selectedReason.id,
      reasonName: this.selectedReason.name
    });
  }

  addPhotoEvidence() {
    // This would typically open a dialog or component to add photo evidence
    // For now, we'll just increment the counter
    this.photoCount++;
  }

  save(): void {
    if (this.extraForm.valid) {
      this.dialogRef.close(this.extraForm.value);
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
