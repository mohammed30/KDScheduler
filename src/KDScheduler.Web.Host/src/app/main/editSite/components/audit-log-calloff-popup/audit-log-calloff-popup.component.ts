// audit-log-popup.component.ts
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';

import { take } from 'rxjs';
import { AuditDto } from '@shared/service-proxies/service-proxies';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { calloffUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-audit-log-calloff-popup',
  templateUrl: './audit-log-calloff-popup.component.html',
  styleUrls: ['./audit-log-calloff-popup.component.css'],
})
export class AuditLogCalloffPopupComponent implements OnChanges,OnInit  {
  @Input() showPopup = false;
  @Input() callRef: number;
  @Output() closePopup = new EventEmitter();
  @Input() callOffData: calloffUpdateModel;

  isShowAuditLogCalloffpopupVisible : boolean = true;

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

  ngOnChanges(): void {
    debugger
    this.isLoading = true;
    if (this.callRef) {
      this.schedulerquery
        .getAuditLogForCallRef(61809)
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

  closeAuditLogCalloffPopup(): void {
    this.showPopup = false;
    this.closePopup.emit();
  }
}
