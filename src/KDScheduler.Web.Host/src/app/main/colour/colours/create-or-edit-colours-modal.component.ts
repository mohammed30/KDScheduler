import { Component, ViewChild, Injector, Output, EventEmitter, OnInit, ElementRef } from '@angular/core';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { debounceTime, finalize, switchMap } from 'rxjs/operators';
import { ColoursServiceProxy, CreateOrEditColoursDto } from '@shared/service-proxies/service-proxies';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  selector: 'createOrEditColoursModal',
  templateUrl: './create-or-edit-colours-modal.component.html',
})
export class CreateOrEditColoursModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;

  @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

  active = false;
  saving = false;

  colours: CreateOrEditColoursDto = new CreateOrEditColoursDto();

  constructor(
    injector: Injector,
    private _coloursServiceProxy: ColoursServiceProxy,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  show(coloursId?: number): void {
    if (!coloursId) {
      this.colours = new CreateOrEditColoursDto();
      this.colours.id = coloursId;

      this.active = true;
      this.modal.show();
    } else {
      this._coloursServiceProxy.getColoursForEdit(coloursId).subscribe((result) => {
        this.colours = result.colours;

        this.active = true;
        this.modal.show();
      });
    }
  }

  save(): void {
    this.saving = true;

    this._coloursServiceProxy
      .createOrEdit(this.colours)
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
