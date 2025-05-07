import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { Reason } from '../add-edit-extra/add-edit-extra.component';

@Component({
  selector: 'app-select-reason-popup',
  templateUrl: './select-reason-popup.component.html',
  styleUrls: ['./select-reason-popup.component.scss']
})
export class SelectReasonPopupComponent implements OnInit {
  @Input() isVisible = false;
  @Input() selectedReasonId: number | null = null;
  @Input() reasons: Reason[] = [];
  @Output() onClose = new EventEmitter<void>();
  @Output() onSelect = new EventEmitter<Reason>();

  ngOnInit(): void {
    // Component initialization logic if needed
  }

  selectReason(reasonId: number): void {
    const selectedReason = this.reasons.find(r => r.id === reasonId);
    if (selectedReason) {
      this.onSelect.emit(selectedReason);
      this.close();
    }
  }

  close(): void {
    this.onClose.emit();
  }
} 