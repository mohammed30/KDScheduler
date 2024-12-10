import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, finalize, switchMap } from 'rxjs/operators';
import { RemindersServiceProxy, CreateOrEditRemindersDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  selector: 'createOrEditRemindersModal',
  templateUrl: './create-or-edit-reminders-modal.component.html',
})
export class CreateOrEditRemindersModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  active = false;
  saving = false;

  reminders: CreateOrEditRemindersDto = new CreateOrEditRemindersDto();

  constructor(
    injector: Injector,
    private _remindersServiceProxy: RemindersServiceProxy,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  show(remindersId?: number): void {
    if (!remindersId) {
      this.reminders = new CreateOrEditRemindersDto();
      this.reminders.id = remindersId;
      this.reminders.date = this._dateTimeService.getStartOfDay();

      this.active = true;
      this.modal.show();
    } else {
      this._remindersServiceProxy.getRemindersForEdit(remindersId).subscribe((result) => {
        this.reminders = result.reminders;

        this.active = true;
        this.modal.show();
      });
    }
  }

  save(): void {
    this.saving = true;

    this._remindersServiceProxy
      .createOrEdit(this.reminders)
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
