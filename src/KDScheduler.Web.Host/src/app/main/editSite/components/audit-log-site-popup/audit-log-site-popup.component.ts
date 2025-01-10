// audit-log-popup.component.ts
import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';
import { AuditDto } from '@shared/service-proxies/service-proxies';
import { editQueryService } from '../../services/editSite-query.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy } from '../../editSite.service';

@Component({
  selector: 'audit-log-site-popup',
  templateUrl: './audit-log-site-popup.component.html',
  styleUrls: ['./audit-log-site-popup.component.css'],
})
export class AuditLogSitePopupComponent implements OnChanges {
  @Input() showPopup = false;
  @Input() callRef: number;
//  callRef =11731;
  @Output() closePopup = new EventEmitter();
debugger; 
  isLoading = false;
  dataSource: AuditDto[] = [];

  constructor(private schedulerquery: schedulerQueryService ,private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,) {}
  
  ngOnChanges(): void {
    this.isLoading = true;
    if (this.callRef) {
      this._EditSiteAppServiceProxy
        .GetAuditLogForSite("444")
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
  }
}
