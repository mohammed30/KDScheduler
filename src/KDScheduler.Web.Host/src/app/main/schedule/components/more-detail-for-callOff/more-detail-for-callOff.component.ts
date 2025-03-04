import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CallOffService, moreDetailCallOffPopupParamters, SiteResult } from '../../models/callOff-models-for-detail';
import { forkJoin, take } from 'rxjs';
import { StatusClassesWithGradient } from '../../Enums/status-classes';
import { ColoursDto, StaffDto } from '@shared/service-proxies/service-proxies';
import { CallOffType } from '../../Enums/call-off-type';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-more-detail-for-callOff',
  templateUrl: './more-detail-for-callOff.component.html',
  styleUrls: ['./more-detail-for-callOff.component.css'],
})
export class MoreDetailForCallOffComponent implements OnInit {
  @Input() isPopupVisible = false;
  @Input() selectedAppointment: moreDetailCallOffPopupParamters = null;
  @Output() onClosePopup = new EventEmitter();

  siteDetails: SiteResult;
  staff: StaffDto[] = [];
  readonly CALLOFFTYPES = CallOffType;
  callOffServices: CallOffService[];
  colors: ColoursDto[] = [];
  constructor(
    private _schedulerQuery: schedulerQueryService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    this.siteDetails = {
      site: '',
      site2: '',
      company: '',
    };
    this.callOffServices = [];
  }
  ngOnInit(): void {
    const callRef = this.selectedAppointment?.appointment?.callref;

    if (callRef) {
      this.loadColors(callRef);
      forkJoin({
        siteAndCalloff: this._schedulerQuery.getSiteAndCalloffDetails(callRef).pipe(take(1)),
        staff: this._schedulerQuery.getStaffForCallOff(callRef).pipe(take(1)),
      }).subscribe({
        next: ({ siteAndCalloff, staff }) => {
          const [calloff, site] = siteAndCalloff;

          this.siteDetails = site || this.siteDetails;

          const combinedServicesMap = new Map<string, any>();

          calloff.forEach((service: CallOffService) => {
            if (!combinedServicesMap.has(service.plotRef)) {
              combinedServicesMap.set(service.plotRef, {
                plotRef: service.plotRef,
                serviceName: service.serviceName || '',
                status: service.status,
              });
            } else {
              const existing = combinedServicesMap.get(service.plotRef);
              existing.serviceName += `, ${service.serviceName}`;
            }
          });

          this.callOffServices = Array.from(combinedServicesMap.values());
          this.staff = staff;
        },
        error: (err) => {
          console.error('Error fetching data:', err);
        },
      });
    }
  }

  private loadColors(callRef: number): void {
    this._schedulerQuery
      .GetColorsCallOffFromPlotServices(callRef)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (res) this.colors = res;
        },
        error: (err) => {
          console.error('Error loading colors:', err);
        },
      });
  }

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
  }

  getStatus(status: number) {
    return this._schedulerQuery.getCallOfStatuse(status);
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;

      e.rowElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._schedulerUtilities.getStatusColor(status);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }
}
