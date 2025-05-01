import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { SelectExtraDialogComponent } from '../select-extra-dialog/select-extra-dialog.component';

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
export class AddEditExtraComponent implements OnInit {
  extraForm: FormGroup;
  photoCount = 0;
  selectedExtra: { id: number; name: string } | null = null;
  selectedReason: { id: number; name: string } | null = null;
  isEditMode = false;
  extraId: number | null = null;
  callOffId: string | null = null;
  callOffTitle: string | null = null;

  constructor(
    private fb: FormBuilder,
    private dialog: MatDialog,
    private router: Router,
    private route: ActivatedRoute,
    private location: Location
  ) {
    this.extraForm = this.fb.group({
      plotNumber: ['', Validators.required],
      metresUsed: [''],
      extraDetails: ['', Validators.required],
      extraId: [null],
      extraName: [''],
      reasonId: [null],
      reasonName: [''],
    });
  }

  ngOnInit(): void {
    // Check if this is an edit or add operation
    this.extraId = this.route.snapshot.paramMap.get('extraId') ? 
      Number(this.route.snapshot.paramMap.get('extraId')) : null;
    
    this.isEditMode = !!this.extraId;
    
    // Try to get data from router state
    const navigationState = window.history.state;
    if (navigationState) {
      this.callOffId = navigationState.callOffId || null;
      this.callOffTitle = navigationState.callOffTitle || null;
      
      // If editing an existing extra
      if (navigationState.extra) {
        const extra = navigationState.extra;
        this.extraForm.patchValue({
          plotNumber: extra.plotNumber || '',
          metresUsed: extra.metresUsed || '',
          extraDetails: extra.description || '',
          extraId: extra.id || null,
          extraName: extra.name || '',
          reasonId: extra.reasonId || null,
          reasonName: extra.reasonName || '',
        });
        
        if (extra.id) {
          this.selectedExtra = { id: extra.id, name: extra.name || '' };
        }
        
        if (extra.reasonId) {
          this.selectedReason = { id: extra.reasonId, name: extra.reasonName || '' };
        }
      }
    }
    
    // If we couldn't get data from navigation state and it's edit mode,
    // we should fetch the extra data from the service
    if (this.isEditMode && !this.selectedExtra && this.extraId) {
      // Fetch extra data from service (simulated for now)
      this.loadExtraDetails(this.extraId);
    }
  }

  loadExtraDetails(extraId: number): void {
    // This would normally call a service to get extra details
    // For now, we'll simulate data
    const mockExtra = {
      id: extraId,
      name: 'Sample Extra ' + extraId,
      plotNumber: 'P-' + extraId,
      metresUsed: '10',
      description: 'Sample description for extra ' + extraId,
      reasonId: 1,
      reasonName: 'Sample Reason'
    };
    
    this.extraForm.patchValue({
      plotNumber: mockExtra.plotNumber,
      metresUsed: mockExtra.metresUsed,
      extraDetails: mockExtra.description,
      extraId: mockExtra.id,
      extraName: mockExtra.name,
      reasonId: mockExtra.reasonId,
      reasonName: mockExtra.reasonName,
    });
    
    this.selectedExtra = { id: mockExtra.id, name: mockExtra.name };
    this.selectedReason = { id: mockExtra.reasonId, name: mockExtra.reasonName };
  }

  selectExtra() {
    const dialogRef = this.dialog.open(SelectExtraDialogComponent, {
      width: '350px',
      height: '400px',
      position: { top: '180px' },
      maxWidth: '100vw',
      hasBackdrop: false,
      autoFocus: false,
      data: {
        selectedExtraId: this.selectedExtra?.id
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.selectedExtra = result;
        this.extraForm.patchValue({
          extraId: result.id,
          extraName: result.name
        });
      }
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
      console.log('Saving extra:', this.extraForm.value);
      // Here you would normally save to your service
      
      // Navigate back to extras list
      this.router.navigate(['../../extras'], { relativeTo: this.route });
    }
  }

  cancel(): void {
    // Navigate back or use browser's back functionality
    this.location.back();
  }
}
