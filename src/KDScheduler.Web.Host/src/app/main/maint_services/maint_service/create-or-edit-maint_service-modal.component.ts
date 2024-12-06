import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, finalize, switchMap } from 'rxjs/operators';
import { Maint_serviceServiceProxy, CreateOrEditMaint_serviceDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  selector: 'createOrEditMaint_serviceModal',
  templateUrl: './create-or-edit-maint_service-modal.component.html',
})
export class CreateOrEditMaint_serviceModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  active = false;
  saving = false;

  maint_service: CreateOrEditMaint_serviceDto = new CreateOrEditMaint_serviceDto();

  constructor(
    injector: Injector,
    private _maint_serviceServiceProxy: Maint_serviceServiceProxy,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  show(maint_serviceId?: number): void {
    if (!maint_serviceId) {
      this.maint_service = new CreateOrEditMaint_serviceDto();
      this.maint_service.id = maint_serviceId;

      this.active = true;
      this.modal.show();
    } else {
      this._maint_serviceServiceProxy.getMaint_serviceForEdit(maint_serviceId).subscribe((result) => {
        this.maint_service = result.maint_service;

        this.active = true;
        this.modal.show();
      });
    }
  }

  save(): void {
    this.saving = true;

    this._maint_serviceServiceProxy
      .createOrEdit(this.maint_service)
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
