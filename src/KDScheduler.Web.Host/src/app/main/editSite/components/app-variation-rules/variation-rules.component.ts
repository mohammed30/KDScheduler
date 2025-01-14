import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-variation-rules',
  templateUrl: './variation-rules.component.html',
  styleUrls: ['./variation-rules.component.css']
})
export class VariationRulesComponent {
     @Input() isPopupVisible: boolean;
     @Input() siteId: string;
    @Output() onClose = new EventEmitter<boolean>();
      isVariationRulesPopupVisible : boolean = true;
  selectedQsLimit: string | null = null;


  qsLimits = ['Limit 1', 'Limit 2', 'Limit 3'];

  variationRules = [
    { category: 'All Variations', signed: false, agent: false, van: false, authority: false },
    { category: 'Expansion/Render Joints to House & Garage', signed: false, agent: false, van: false, authority: false },
    { category: 'Expansion Joints to Garden & Boundary Wall', signed: false, agent: false, van: false, authority: false },
    { category: 'Stone Cills', signed: false, agent: false, van: false, authority: false },
    { category: 'Day Works for Snagging/Repairs', signed: false, agent: false, van: false, authority: false },
    { category: 'Extra Sanitary/Internal Detail', signed: false, agent: false, van: false, authority: false },
    { category: 'Extra External Detail', signed: false, agent: false, van: false, authority: false },
    { category: 'Floors', signed: false, agent: false, van: false, authority: false }
  ];

  showPopup() {
    // this.popupVisible = true;
  }

  cancel() {
    // this.popupVisible = false;
  }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  save() {
    console.log('Saved data:', this.variationRules);
    console.log('Selected QS Limit:', this.selectedQsLimit);
    // this.popupVisible = false;
  }
}
