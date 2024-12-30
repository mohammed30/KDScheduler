import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { PopupInOffecDataModel } from '../../models/popup-inOffec-data-model';
import { take } from 'rxjs';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { Appointment } from '../../models/calloff-model';

@Component({
  selector: 'app-in-office-popup',
  templateUrl: './in-office-popup.component.html',
  styleUrls: ['./in-office-popup.component.css'],
})
export class InOfficePopupComponent {
  constructor(private _scehdulerCommand: schedulerCommandService) {}
  @Input() isVisible: boolean = false;
  @Input() popupData!: PopupInOffecDataModel;
  @Output() onPopupClose = new EventEmitter<void>();
  @Output() onAppointmentCreated = new EventEmitter<Appointment>();

  selectedOption: string = 'available';
  isDataSaved: boolean = false;

  availabilityOptions = [
    { label: 'Available', value: 'available' },
    { label: 'All Day', value: 'allDay' },
    { label: 'AM Only', value: 'amOnly' },
    { label: 'PM Only', value: 'pmOnly' },
  ];

  toolbarButtons = [
    {
      options: {
        text: 'Close',
        stylingMode: 'outlined',
        type: 'danger',
        icon: 'close',
        visible: !this.isDataSaved,
        onClick: () => this.onCancel(),
      },
    },
    {
      options: {
        text: 'Save',
        stylingMode: 'contained',
        type: 'success',
        icon: 'check',
        onClick: () => this.onSave(),
      },
    },
  ];

  onCancel(): void {
    this.isVisible = false;
    this.onPopupClose.emit();
  }

  onSave(): void {
    if (this.selectedOption === 'available') {
      this.onCancel();
      return;
    }
    this.isDataSaved = true;
    const model = new CalloffDto();
    model.sitetext = '    ';
    model.requested_by = '   ';
    model.plot_description = '    ';
    model.service_description = '  ';
    model.typeid = this.popupData.typeId;
    model.status = this.popupData.status;
    model.staffid = this.popupData.ownerId[0];
    model.am = this.selectedOption === 'amOnly';
    model.datescheduled = DateTime.fromJSDate(this.popupData.startDate);
    model.duration = this.selectedOption === 'amOnly' || this.selectedOption === 'pmOnly' ? 50 : 100;
    model.start_time = this.selectedOption === 'amOnly' ? 0 : this.selectedOption === 'pmOnly' ? 30 : 0;

    this._scehdulerCommand
      .checkConflictBeforeInsert(model)
      .pipe(take(1))
      .subscribe({
        next: (response: string) => {
          if (response === '') {
            this.saveCallOff(model);
          } else {
            this._scehdulerCommand.showMessageInPopup(`There is already an '${response}' flag set for this date`, true);
          }
        },
        error: (error) => {
          this.isDataSaved = false;
          console.error(error);
          this._scehdulerCommand.showMessageInPopup('Error while saving the call-off.', true);
        },
      });
  }

  saveCallOff(model: CalloffDto): void {
    this._scehdulerCommand
      .createNewCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: (response: CalloffDto) => {
          this.isDataSaved = false;
          this.onAppointmentCreated.emit({
            am: response.am,
            id: response.id,
            text: response.text,
            notes: response.notes,
            endDate: DateTime.fromISO(response.endDate.toString()).toJSDate(),
            startDate: DateTime.fromISO(response.startDate.toString()).toJSDate(),
            status: response.status,
            siteid: response.siteid,
            typeId: response.typeid,
            callref: response.callref,
            duration: response.duration,
            sitetext: response.sitetext,
            ownerId: [response.staffid],
            borderColor: response.colours,
            ftcStatus: response.ftc_status,
            createdBy: response.created_by,
            note_count: response.note_count,
            totalprice: response.totalprice,
            requestedBy: response.requested_by,
            description: response.plot_description,
            hide_site_notes: response.hide_site_notes,
            hide_spec_notes: response.hide_spec_notes,
            notesprice: response.notesprice,
            index_staff_qty: response.index_staff_qty,
            job_notes: response.job_notes,
            plot_description: response.plot_description,
            next_available: response.next_available,
            start_time: response.start_time,
            datescheduled: DateTime.fromISO(response.datescheduled.toString()),
          });
          this.isVisible = false;
          this.onPopupClose.emit();
        },
        error: (error) => {
          this.isDataSaved = false;
          console.error(error);
          this._scehdulerCommand.showMessageInPopup('Error while saving the call-off.', true);
        },
      });
  }
}
