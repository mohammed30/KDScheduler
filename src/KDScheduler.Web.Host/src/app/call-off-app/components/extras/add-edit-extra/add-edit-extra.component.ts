import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Location } from '@angular/common';
import { SelectExtraPopupComponent } from '../select-extra-popup/select-extra-popup.component';

export interface ExtraData {
  plotNumber?: string;
  metresUsed?: string;
  extraDetails?: string;
  extraId?: number;
  extraName?: string;
  reasonId?: number;
  reasonName?: string;
}

export interface Reason {
  id: number;
  name: string;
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
  isSelectExtraPopupVisible = false;
  isSelectReasonPopupVisible = false;

  readonly reasons: Reason[] = [
    { id: 1, name: 'Weather' },
    { id: 2, name: 'Can\'t Reach' },
    { id: 3, name: 'Not Enough Time' },
    { id: 4, name: 'Illness/Emergency' },
    { id: 5, name: 'Other Traders in Plot' },
    { id: 6, name: 'Other - State Reason in Notes' },
    { id: 7, name: 'Office/Staff Error' },
    { id: 8, name: 'Don\'t do on this site' },
    { id: 9, name: 'Large Gaps' },
    { id: 10, name: 'Not Fitted (State what in notes if necessary)' },
    { id: 11, name: 'Scaffold in way' },
    { id: 12, name: 'Scaffold Dropped' },
    { id: 13, name: 'Ground Works' },
    { id: 14, name: 'Tapes On' },
    { id: 15, name: 'Jet Washing' },
    { id: 16, name: 'Not Clean' },
    { id: 17, name: 'Already Done' }
  ];

  constructor(
    private fb: FormBuilder,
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
    this.isSelectExtraPopupVisible = true;
  }

  onExtraSelected(extra: { id: number; name: string }) {
    this.selectedExtra = extra;
    this.extraForm.patchValue({
      extraId: extra.id,
      extraName: extra.name
    });
  }

  onExtraPopupClose() {
    this.isSelectExtraPopupVisible = false;
  }
  
  selectReason() {
    console.log('Opening reason popup');
    this.isSelectReasonPopupVisible = true;
  }

  onReasonSelected(reason: Reason) {
    console.log('Reason selected:', reason);
    this.selectedReason = reason;
    this.extraForm.patchValue({
      reasonId: reason.id,
      reasonName: reason.name
    });
    this.isSelectReasonPopupVisible = false;
  }

  onReasonPopupClose() {
    console.log('Closing reason popup');
    this.isSelectReasonPopupVisible = false;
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
