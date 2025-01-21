import { Component, EventEmitter, Input, Output } from '@angular/core';
import { calloffUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-variation-rules',
  templateUrl: './variation-rules.component.html',
  styleUrls: ['./variation-rules.component.css']
})
export class VariationRulesComponent {
     @Input() isPopupVisible: boolean;
     @Input() siteId: string;
    @Output() onClose = new EventEmitter<boolean>();
    @Input() callOffData: calloffUpdateModel;
    isVariationRulesPopupVisible : boolean = true;

 // Form Data for All Variations
 variationRules = {
  allVariations: {
    signedDeliveryTicket: false,
    siteInstructionFromAgent: false,
    siteInstructionInVan: false,
    qsAuthority: false
  }
};

// Site Extras Data
siteExtras = [
  { label: 'Expansion/Render Joints to House & Garage', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false },
  { label: 'Expansion Joints to Garden & Boundary Wall', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false },
  { label: 'Stone Cills', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false }
];

// Sales Extras Data
salesExtras = [
  { label: 'Floors', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false },
  { label: 'Personnel Doors', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false },
  { label: 'Extra Internal Details', signedDeliveryTicket: false, siteInstructionFromAgent: false, siteInstructionInVan: false, qsAuthority: false }
];

qsLimits: string[] = ['Low', 'Medium', 'High'];
selectedQsLimit: string = '';

// showPopup(): void {
//   debugger
//   this.isVariationRulesPopupVisible = true;
// }
closeButtonOptions = {
  text: 'Close',
  stylingMode: 'outlined',
  type: 'danger',
  icon: 'close',
  onClick: () => this.closePopup(false),
};
saveButtonOptions = {
  stylingMode: 'contained',
  text: 'Save',
  type: 'success',
  // onClick: () => this.save(),
  // icon: () => (this.isSaving ? 'spinner' : 'check'),
};
closePopup(refreshData: boolean): void {
  this.isPopupVisible = false;
  this.onClose.emit(refreshData);
}
cancel(): void {
  this.closePopup(false);
}

save(): void {
  console.log('Saved Data:', this.variationRules, this.siteExtras, this.salesExtras);
  console.log('Selected QS Limit:', this.selectedQsLimit);
  // this.closePopup(true);
}
}