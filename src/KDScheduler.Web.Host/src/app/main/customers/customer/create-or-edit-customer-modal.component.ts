import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, finalize, switchMap } from 'rxjs/operators';
import { CustomerServiceProxy, CreateOrEditCustomerDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  selector: 'createOrEditCustomerModal',
  templateUrl: './create-or-edit-customer-modal.component.html',
})
export class CreateOrEditCustomerModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;
  @ViewChild('houseModal', { static: false }) houseModal: CreateOrEditCustomerModalComponent;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  active = false;
  saving = false;

  customer: CreateOrEditCustomerDto = new CreateOrEditCustomerDto();

  constructor(
    injector: Injector,
    private _customerServiceProxy: CustomerServiceProxy,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  show(customerId?: number): void {
    if (!customerId) {
      this.customer = new CreateOrEditCustomerDto();
      this.customer.id = customerId;

      this.active = true;
      this.modal.show();
    } else {
      this._customerServiceProxy.getCustomerForEdit(customerId).subscribe((result) => {
        this.customer = result.customer;

        this.active = true;
        this.modal.show();
      });
    }
  }

  save(): void {
    this.saving = true;

    this._customerServiceProxy
      .createOrEdit(this.customer)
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
