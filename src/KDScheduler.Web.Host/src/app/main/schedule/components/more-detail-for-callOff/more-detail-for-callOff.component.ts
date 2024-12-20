import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CallOffService, moreDetailCallOffPopupParamters, SiteResult } from '../../models/callOff-models-for-detail';
import { take } from 'rxjs';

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
      company: '',
      site: '',
      site2: '',
    };
    this.calloffServices = [];
  }

  ngOnChanges() {
    this._scedulerQuery
      .getSiteAndCalloffDetails(this.selectedAppointment.appointment.callref)
      .pipe(take(1))
      .subscribe({
        next: ([calloff, site]) => {
          console.log('CallOff Services:', calloff);
          console.log('Site Details:', site);
          this.siteDetails = site;
          this.calloffServices = calloff;
        },
        error: (err) => {
          console.error('Error fetching details:', err);
        },
      });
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

      e.rowElement.classList.remove(
        '!bg-completed',
        '!bg-partComplelte',
        '!bg-assigned',
        '!bg-purple-500',
        '!bg-meeting',
        '!text-white',
        '!text-black',
      );

      const colorClasses = this._scedulerQuery.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }
}
