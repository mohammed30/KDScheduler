import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { appointmentUpdateModel } from '../../models/calloff-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CallOffType } from '../../Enums/call-off-type';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { take } from 'rxjs';
import { DateTime } from 'luxon';

@Component({
  selector: 'app-EditSnag',
  templateUrl: './EditSnag.component.html',
  styleUrls: ['./EditSnag.component.css'],
})
export class EditSnagComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: appointmentUpdateModel;

  isSaving: boolean = false;

  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extras' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    console.log(this.callOffData);
  }

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };

  saveButtonOptions = {
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => this.save(),
    icon: () => (this.isSaving ? 'spinner' : 'check'),
  };

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  save(): void {
    if (this.isSaving) return;

    this.isSaving = true;
    const model = new CalloffDto();
    model.sitetext = this.callOffData.site;
    model.callref = this.callOffData.callRef;
    model.hide_site_notes = this.callOffData.hideSiteNotes;
    model.hide_spec_notes = this.callOffData.hideSpecificationNotes;
    model.am = this.callOffData.am;
    model.typeid = this.callOffData.typeId;
    model.service_description = this.callOffData.title;
    model.job_notes = this.callOffData.jobNotes;
    model.plot_description = this.callOffData.plots;
    model.index_staff_qty = this.callOffData.noOfStaff;
    model.next_available = this.callOffData.fitToCancellation;
    model.status = this.callOffData.status;
    model.requested_by = this.callOffData.requestBy;
    model.totalprice = this.callOffData.applicatorPrice;
    model.datescheduled = this.callOffData.datescheduled;
    model.duration = this.callOffData.duration;

    this._schedulerCommand
      .updateSnagCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommand.showMessageInPopup('Snag updated successfully', false, false);
          this.closePopup(true);
        },
        error: (error) => {
          this.isSaving = false;
          console.error('Failed to update snag', error);
          this._schedulerCommand.showMessageInPopup('Failed to update snag', true);
        },
        complete: () => {
          this.isSaving = false;
        },
      });
  }

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
  }
}
