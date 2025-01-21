import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { appointmentUpdateModel } from '@app/main/schedule/models/calloff-model';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
// import { Appointment, appointmentUpdateModel } from '../../models/calloff-model';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
import { finalize, take } from 'rxjs';
import { calloffUpdateModel } from '../../models/calloff-model';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
// import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-edit-meeting-call-off-site',
  templateUrl: './edit-meeting-call-off.component.html',
  styleUrls: ['./edit-meeting-call-off.component.css'],
})
export class EditMeetingCallOffSiteComponent {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: calloffUpdateModel;
  isMeatingPopupVisible: boolean = true;
  addNewMeeting: boolean = true;
  isSaving = false;
  hours = Array.from({ length: 11 }, (_, i) => i + 8);
  minutes = Array.from({ length: 6 }, (_, i) => i * 10);

  callOffTypes = [
    { id: 'MEETING', text: 'MEETING' },
    { id: 'CUSTOMER CARE', text: 'CUSTOMER CARE' },
    { id: 'COSMETIC REPAIRS', text: 'COSMETIC REPAIRS' },
  ];

  get startHour(): number {
    return this.callOffData.startDate.getHours();
  }
  set startHour(value: number) {
    this.updateDateProperty('startDate', 'setHours', value);
  }

  get startMinute(): number {
    return this.callOffData.startDate.getMinutes();
  }
  set startMinute(value: number) {
    this.updateDateProperty('startDate', 'setMinutes', value);
  }

  get endHour(): number {
    return this.callOffData.endDate.getHours();
  }

  get endMinute(): number {
    return this.callOffData.endDate.getMinutes();
  }
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.saveCallOff();
    },
  };
  constructor(
    private _schedulerCommand: schedulerCommandService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
    private _schedulerQuery: schedulerQueryService,
  ) {}

  private updateDateProperty(
    dateProp: keyof Pick<appointmentUpdateModel, 'startDate' | 'endDate'>,
    setter: keyof Omit<Date, 'toJSON' | 'toISOString' | 'toUTCString' | 'toString'>,
    value: number,
  ): void {
    const currentDate = this.callOffData[dateProp];
    if (currentDate instanceof Date) {
      // Clone the date to avoid mutating the original
      const updatedDate = new Date(currentDate);
      if (typeof updatedDate[setter] === 'function') {
        // Ensure setter is a valid function on the Date object
        (updatedDate[setter] as (val: number) => void)(value);
        this.callOffData[dateProp] = updatedDate;
        this.updateEndTime();
      } else {
        console.error(`Invalid setter: ${String(setter)} is not a function on Date.`);
      }
    } else {
      console.error(`Invalid date property: ${dateProp} is not a Date instance.`);
    }
  }

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.duration / 100) * 10 * 60;
    const endDate = new Date(this.callOffData.startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);
    this.callOffData.endDate = endDate;
  }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  saveCallOff(): void {
    debugger
    this.isSaving = true;
    // if (this.isSaving) return;
    const model = new CalloffDto();
    model.am = this.callOffData.am;
    model.staffid = this.callOffData.staffId;
    model.sitetext = this.callOffData.site;
    model.typeid = this.callOffData.typeId;
    model.status = this.callOffData.status;
    model.callref = this.callOffData.callRef;
    model.duration = this.callOffData.duration;
    model.job_notes = this.callOffData.jobNotes;
    model.plot_description = this.callOffData.plots;
    model.requested_by = this.callOffData.requestBy;
    model.index_staff_qty = this.callOffData.noOfStaff;
    model.service_description = this.callOffData.title;
    model.totalprice = this.callOffData.applicatorPrice;
    model.datescheduled = this.callOffData.datescheduled;
    model.hide_site_notes = this.callOffData.hideSiteNotes;
    model.next_available = this.callOffData.fitToCancellation;
    model.hide_spec_notes = this.callOffData.hideSpecificationNotes;

    debugger;
    if (this.addNewMeeting) {
      this._EditSiteAppServiceProxy
        .SaveNewCallOff(model)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.showMessageInPopup('Meeting added successfully', MessagesTypes.success);
            // this.closePopup(true);
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Failed to added Meeting', error);
            this._schedulerCommand.showMessageInPopup('Failed to added Meeting', MessagesTypes.error);
          },
          complete: () => {
            this.isSaving = false;
          },
        });
    } else {
      this._schedulerCommand
        .updateSnagCallOff(model)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.showMessageInPopup('Snag updated successfully', MessagesTypes.success);
            // this.closePopup(true);
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Failed to update snag', error);
            this._schedulerCommand.showMessageInPopup('Failed to update snag', MessagesTypes.error);
          },
          complete: () => {
            this.isSaving = false;
          },
        });
    }
  }
}
