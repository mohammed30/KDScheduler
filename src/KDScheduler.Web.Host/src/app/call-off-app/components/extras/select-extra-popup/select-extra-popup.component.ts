import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';

export interface Extra {
  id: number;
  name: string;
}

@Component({
  selector: 'app-select-extra-popup',
  templateUrl: './select-extra-popup.component.html',
  styleUrls: ['./select-extra-popup.component.scss']
})
export class SelectExtraPopupComponent implements OnInit {
  @Input() isVisible = false;
  @Input() selectedExtraId: number | null = null;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSelect = new EventEmitter<Extra>();

  extras: Extra[] = [];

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
  }

  selectExtra(extraId: number): void {
    const selectedExtra = this.extras.find(e => e.id === extraId);
    if (selectedExtra) {
      this.onSelect.emit(selectedExtra);
      this.close();
    }
  }

  close(): void {
    this.onClose.emit();
  }
} 