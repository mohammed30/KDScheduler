import { Component, EventEmitter, Input, Output } from '@angular/core';

export interface Reason {
  id: number;
  name: string;
}

@Component({
  selector: 'app-sample-reason-popup',
  template: `
    <div class="popup-overlay" *ngIf="isVisible">
      <div class="popup-container">
        <div class="popup-header">
          <h2>Select Abort Reason</h2>
          <button mat-icon-button (click)="close()" aria-label="Close">
            <span class="close-x">&#10005;</span>
          </button>
        </div>
        <div class="popup-content">
          <ul class="reason-list">
            <li
              *ngFor="let reason of reasons"
              (click)="selectReason(reason)"
              [class.selected]="reason.id === selectedReasonId"
            >
              <span class="custom-radio">
                <span class="radio-outer">
                  <span
                    class="radio-inner"
                    *ngIf="reason.id === selectedReasonId"
                  ></span>
                </span>
              </span>
              <span class="reason-label">{{ reason.name }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .popup-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      backdrop-filter: blur(2px);
    }

    .popup-container {
      background-color: white;
      border-radius: 8px;
      width: 90%;
      max-width: 600px;
      max-height: 80vh;
      display: flex;
      flex-direction: column;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
      animation: popupFadeIn 0.2s ease-out;
    }

    @keyframes popupFadeIn {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .popup-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;
      background-color: #fafafa;

      h2 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 500;
        color: #333;
      }
    }

    .popup-content {
      padding: 24px;
      overflow-y: auto;
      max-height: calc(80vh - 70px);
    }

    .reason-list {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .reason-list li {
      display: flex;
      align-items: center;
      padding: 14px 0 14px 8px;
      cursor: pointer;
      border-radius: 4px;
      font-size: 1rem;
      transition: background 0.15s;
      border: none;
    }

    .reason-list li.selected,
    .reason-list li:hover {
      background: #f5faff;
    }

    .custom-radio {
      display: flex;
      align-items: center;
      margin-right: 16px;
    }

    .radio-outer {
      width: 22px;
      height: 22px;
      border: 2px solid #0a2240;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #fff;
    }

    .radio-inner {
      width: 10px;
      height: 10px;
      background: #0a2240;
      border-radius: 50%;
      display: block;
    }

    .reason-label {
      flex: 1;
      color: #0a2240;
      font-size: 1rem;
      line-height: 1.3;
      user-select: none;
    }

    .close-x {
      font-size: 1.5rem;
      font-weight: 700;
      color: #888;
      display: flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      line-height: 1;
    }

    .close-x:hover {
      color: #222;
    }
  `]
})
export class SampleReasonPopupComponent {
  @Input() isVisible = false;
  @Input() selectedReasonId: number | null = null;
  @Output() onClose = new EventEmitter<void>();
  @Output() onSelect = new EventEmitter<Reason>();

  reasons: Reason[] = [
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

  selectReason(reason: Reason): void {
    this.onSelect.emit(reason);
    this.close();
  }

  close(): void {
    this.onClose.emit();
  }
} 