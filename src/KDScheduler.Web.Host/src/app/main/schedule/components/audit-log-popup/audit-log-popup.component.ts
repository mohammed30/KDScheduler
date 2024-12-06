// audit-log-popup.component.ts
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';
import { AuditDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-audit-log-popup',
  templateUrl: './audit-log-popup.component.html',
  styleUrls: ['./audit-log-popup.component.css'],
})
export class AuditLogPopupComponent implements OnChanges {
  @Input() showPopup = false;
  @Input() callRef: number;
  @Output() closePopup = new EventEmitter();

  isLoading = false;
  dataSource: AuditDto[] = [];

  constructor(private schedulerquery: schedulerQueryService) {}

  ngOnChanges(): void {
    this.isLoading = true;
    if (this.callRef) {
      this.schedulerquery
        .getAuditLogForCallRef(this.callRef)
        .pipe(take(1))
        .subscribe((data) => {
          console.log('Audit log data:', data);
          this.isLoading = false;
          this.dataSource = data;
        });
    }
  }

  isPopupVisible = false;
  fullDescription: string = '';

  showFullDescription(description: string): void {
    this.fullDescription = description;
    this.isPopupVisible = true;
  }

  closeAuditLogPopup(): void {
    this.closePopup.emit();
    this.showPopup = false;
  }
}
