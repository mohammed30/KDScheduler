import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, finalize, switchMap } from 'rxjs/operators';
import { SiteServiceProxy, CreateOrEditSiteDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  selector: 'createOrEditSiteModal',
  templateUrl: './create-or-edit-site-modal.component.html',
})
export class CreateOrEditSiteModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  active = false;
  saving = false;

  site: CreateOrEditSiteDto = new CreateOrEditSiteDto();

  constructor(
    injector: Injector,
    private _siteServiceProxy: SiteServiceProxy,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  show(siteId?: number): void {
    if (!siteId) {
      this.site = new CreateOrEditSiteDto();
      this.site.id = siteId;
      this.site.date_start = this._dateTimeService.getStartOfDay();
      this.site.date_complete = this._dateTimeService.getStartOfDay();
      this.site.createddate = this._dateTimeService.getStartOfDay();

      this.active = true;
      this.modal.show();
    } else {
      this._siteServiceProxy.getSiteForEdit(siteId).subscribe((result) => {
        this.site = result.site;

        this.active = true;
        this.modal.show();
      });
    }
  }

  save(): void {
    this.saving = true;

    this._siteServiceProxy
      .createOrEdit(this.site)
      .pipe(
        finalize(() => {
          this.saving = false;
        }),
      )
      .subscribe(() => {
        this.notify.info(this.l('SavedSuccessfully'));
        this.close();
        this.modalSave.emit(null);
      });
  }

  close(): void {
    this.active = false;
    this.modal.hide();
  }

  ngOnInit(): void {}
}
