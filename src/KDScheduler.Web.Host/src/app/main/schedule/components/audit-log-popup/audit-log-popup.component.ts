// audit-log-popup.component.ts
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';
import { AuditDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-audit-log-popup',
  templateUrl: './audit-log-popup.component.html',
  styleUrls: ['./audit-log-popup.component.css'],
})
export class AuditLogPopupComponent implements OnInit {
  @Input() showPopup = false;
  @Input() callRef: number;
  @Output() closePopup = new EventEmitter();

  isLoading = false;
  dataSource: AuditDto[] = [];

  constructor(private schedulerquery: schedulerQueryService) {}

  ngOnInit(): void {
    this.isLoading = true;
    if (this.callRef) {
      this.schedulerquery
        .getAuditLogForCallRef(this.callRef)
        .pipe(take(1))
        .subscribe((data) => {
          this.dataSource = data;
          this.isLoading = false;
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
    this.showPopup = false;
    this.closePopup.emit();
    this.dataSource = [];
  }

  isHtml(description: string): boolean {
    const doc = new DOMParser().parseFromString(description, 'text/html');
    return Array.from(doc.body.childNodes).some((node) => node.nodeType === 1);
  }
}
