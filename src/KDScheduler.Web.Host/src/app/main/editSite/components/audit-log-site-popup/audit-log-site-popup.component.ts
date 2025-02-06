// audit-log-popup.component.ts
import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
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
export class AuditLogSitePopupComponent implements OnChanges ,OnInit {
  
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  isAuditLogPopupVisible : boolean = true;
  @Input() showPopup = false;
  @Input() callRef: number;
  @Input() siteId: string;
//  callRef =11731;
  // @Output() closePopup = new EventEmitter();
debugger; 
  isLoading = false;
  dataSource: AuditDto[] = [];

  constructor(private schedulerquery: schedulerQueryService ,private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,) {}
  ngOnInit(): void {
    debugger
    this.isLoading = true;
     {
      debugger
      this._EditSiteAppServiceProxy
        .GetAuditLogForSite(this.siteId)
        .pipe(take(1))
        .subscribe((data) => {
          const itemsArray = data.body.result.items;
          // console.log(itemsArray, "GetCallOffEdit");
          this.dataSource = itemsArray.map((item) => item.calloff);
          // this.dataSource = data.map((item) => item.calloff);
          // data.map((item) => item.calloff);;
          // console.log(this.dataSource,"daaaaaaaaaaaaaaaaaaaaaaaaa");
          this.isLoading = false;
        });
    }
  }
  ngOnChanges(): void {
    debugger
    // this.isLoading = true;
    // if (this.callRef) {
    //   this._EditSiteAppServiceProxy
    //     .GetAuditLogForSite("444")
    //     .pipe(take(1))
    //     .subscribe((data) => {
    //       this.dataSource = data;
    //       console.log(data,"daaaaaaaaaaaaaaaaaaaaaaaaa");
    //       this.isLoading = false;
    //     });
    // }
  }

  // isPopupVisible = false;
  fullDescription: string = '';

  showFullDescription(description: string): void {
    this.fullDescription = description;
    this.isPopupVisible = true;
  }
 
  closeAuditLogPopup(): void {
    this.showPopup = false;
    // this.closePopup.emit();
  }
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => new this.closePopup(false),
  };
  // closePopup(refreshData: boolean): void {
  //   this.isPopupVisible = false;
  //   this.onClose.emit(refreshData);
  // }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
}
