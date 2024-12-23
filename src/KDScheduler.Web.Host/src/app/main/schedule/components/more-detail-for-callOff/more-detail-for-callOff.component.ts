import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CallOffService, moreDetailCallOffPopupParamters, SiteResult } from '../../models/callOff-models-for-detail';
import { take } from 'rxjs';
import { StatusClasses } from '../../Enums/status-classes';

@Component({
  selector: 'app-more-detail-for-callOff',
  templateUrl: './more-detail-for-callOff.component.html',
  styleUrls: ['./more-detail-for-callOff.component.css'],
})
export class MoreDetailForCallOffComponent implements OnChanges {
  @Input() isPopupVisible = false;
  @Input() selectedAppointment: moreDetailCallOffPopupParamters = null;
  @Output() onClosePopup = new EventEmitter();

  siteDetails: SiteResult;
  calloffServices: CallOffService[];
  constructor(private _scedulerQuery: schedulerQueryService) {
    this.siteDetails = {
      site: '',
      site2: '',
      company: '',
    };
    this.calloffServices = [];
  }

  ngOnChanges() {
    if (this.selectedAppointment?.appointment?.callref) {
      this._scedulerQuery
        .getSiteAndCalloffDetails(this.selectedAppointment.appointment.callref)
        .pipe(take(1))
        .subscribe({
          next: ([calloff, site]) => {
            this.siteDetails = site || this.siteDetails;
            this.calloffServices = calloff || this.calloffServices;
          },
          error: (err) => {
            console.error('Error fetching details:', err);
          },
        });
    }
  }

  getType(typeId: number) {
    return this._scedulerQuery.getType(typeId);
  }

  getStatus(status: number) {
    return this._scedulerQuery.getCallOfStatuse(status);
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.classList.remove(...Object.values(StatusClasses).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._scedulerQuery.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }
}
