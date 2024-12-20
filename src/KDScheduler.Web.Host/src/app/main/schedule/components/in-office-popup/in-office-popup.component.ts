import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { PopupInOffecDataModel } from '../../models/popup-inOffec-data-model';
import { take } from 'rxjs';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { Appointment, CalloffModel } from '../../models/calloff-model';
import notify from 'devextreme/ui/notify';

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
            this.showConflictToast(`There is already an '${response}' flag set for this date`);
          }
        },
        error: (error) => {
          this.isDataSaved = false;
          console.error(error);
          this.showConflictToast('Error while saving the call-off.', true);
        },
      });
  }

  saveCallOff(model: CalloffDto): void {
    this._scehdulerCommand
      .createNewCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: (response: CalloffModel) => {
          this.isDataSaved = false;
          this.onAppointmentCreated.emit({
            id: response.id,
            text: response.text,
            notes: response.notes,
            startDate: DateTime.fromISO(response.startDate).toJSDate(),
            endDate: DateTime.fromISO(response.endDate).toJSDate(),
            status: response.status,
            siteid: response.siteid,
            typeId: response.typeid,
            callref: response.callref,
            duration: response.duration,
            sitetext: response.sitetext,
            ownerId: [response.staffid],
            note_count: response.note_count,
            requestedBy: response.requested_by,
            description: response.plot_description,
            borderColor: response.colours,
            ftcStatus: response.ftc_status,
            createdBy: response.created_by,
          });
          this.isVisible = false;
          this.onPopupClose.emit();
        },
        error: (error) => {
          this.isDataSaved = false;
          console.error(error);
          this.showConflictToast('Error while saving the call-off.', true);
        },
      });
  }

  showConflictToast(message: string, iserror: boolean = false) {
    notify({
      message: message,
      type: iserror ? 'error' : 'info',
      displayTime: 3000,
      position: {
        my: 'center top',
        at: 'center top',
      },
    });
  }
}
