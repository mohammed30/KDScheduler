import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { appointmentUpdateModel } from '../../models/calloff-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { CallOffType } from '../../Enums/call-off-type';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { CalloffDto } from '@shared/service-proxies/service-proxies';

@Component({
  selector: 'app-EditSnag',
  templateUrl: './EditSnag.component.html',
  styleUrls: ['./EditSnag.component.css'],
})
export class EditSnagComponent implements OnChanges {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter();
  @Input() callOffData: appointmentUpdateModel;

  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extra' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    console.log(this.callOffData);
  }

  onTypeChanged(event: any): void {
    console.log('Selected Type:', event.value);
    console.log('callOffData.typeId:', this.callOffData.typeId);
  }

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => {
      this.isPopupVisible = false;
      this.onClose.emit();
    },
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.save();
    },
  };

  cancel(): void {
    this.isPopupVisible = false;
  }

  save(): void {
    console.log('Save Data:', {
      site: this.callOffData.site,
      title: this.callOffData.title,
      jobNotes: this.callOffData.jobNotes,
      duration: this.callOffData.duration,
      otherJobs: this.callOffData.otherJobs,
      requestBy: this.callOffData.requestBy,
      targetDate: this.callOffData.startDate,
      staffNumber: this.callOffData.noOfStaff,
      hideSiteNotes: this.callOffData.hideSiteNotes,
      fitIntoCancellation: this.callOffData.fitToCancellation,
    });
    const model = new CalloffDto();
    model.sitetext = this.callOffData.site;
    model.callref = this.callOffData.callRef;
    model.hide_site_notes = this.callOffData.hideSiteNotes;
    model.hide_spec_notes = this.callOffData.hideSpecificationNotes;
    model.am = this.callOffData.am;
    model.typeid = this.callOffData.typeId;
    this.isPopupVisible = false;
  }

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
  }

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.percentageOfDay / 100) * 10 * 60;
    const endDate = new Date(this.callOffData.startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);
    this.callOffData.endDate = endDate;
  }
}
