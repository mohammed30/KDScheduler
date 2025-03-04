import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { PopupInOffecDataModel } from '../../models/popup-inOffec-data-model';
import { finalize, take } from 'rxjs';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { Appointment } from '../../models/calloff-model';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-in-office-popup',
  templateUrl: './in-office-popup.component.html',
  styleUrls: ['./in-office-popup.component.css'],
})
export class InOfficePopupComponent {
  constructor(
    private _schedulerCommand: schedulerCommandService,
    private _schedulerUtilities: SchedulerUtilitiesService,
  ) {}
  @Input() isVisible: boolean = false;
  @Input() popupData!: PopupInOffecDataModel;
  @Output() onPopupClose = new EventEmitter<void>();
  @Output() onAppointmentCreated = new EventEmitter<Appointment>();

  selectedOption: string = 'available';
  durationPercentage: number = 100;
  isDataSaved: boolean = false;
  format = (value: string) => `${value}%`;

  availabilityOptions = [
    { label: 'Available', value: 'available' },
    { label: 'All Day', value: 'allDay' },
    { label: 'AM Only', value: 'amOnly' },
    { label: 'PM Only', value: 'pmOnly' },
    { label: 'Percent Of Day (%)', value: 'custom' },
  ];

  onAvailabilityChange(value: string): void {
    this.selectedOption = value;
    if (value === 'custom') {
      this.durationPercentage = 50;
    }
  }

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
    const model = this.createCallOffModel();
    if (
      this._schedulerUtilities.checkPeriodConflict(this.popupData.startDate, model.duration, this.popupData.ownerId[0])
    ) {
      this._schedulerUtilities.showErrorMessage(
        'callOff cannot be added: Duration exceeds available time or conflicts with existing callOff.',
      );
      this.isDataSaved = false;
      return;
    }

    this._schedulerCommand
      .checkConflictBeforeInsert(model)
      .pipe(take(1))
      .subscribe({
        next: (response: string) => {
          if (!response) this.saveCallOff(model);
          else this._schedulerUtilities.showErrorMessage(`There is already an '${response}' flag set for this date`);
        },
        error: (error) => this.handleSaveError(error, 'Error while checking conflicts.'),
      });
  }

  private createCallOffModel(): CalloffDto {
    const model = new CalloffDto();
    model.sitetext = '    ';
    model.requested_by = '   ';
    model.plot_description = '    ';
    model.service_description = '  ';
    model.typeid = this.popupData.typeId;
    model.status = this.popupData.status;
    model.staffid = this.popupData.ownerId[0] === 0 ? this.popupData.ownerId[1] : this.popupData.ownerId[0];
    model.am = this.selectedOption === 'amOnly';
    model.datescheduled = DateTime.fromJSDate(this.popupData.startDate);
    model.duration = this.calculateDuration();
    model.start_time = this.calculateStartTime();
    return model;
  }

  private calculateDuration(): number {
    if (this.selectedOption === 'amOnly' || this.selectedOption === 'pmOnly') {
      return 50;
    } else if (this.selectedOption === 'custom') {
      return this.durationPercentage;
    }
    return 100;
  }

  private calculateStartTime(): number {
    return this.selectedOption === 'amOnly' ? 0 : this.selectedOption === 'pmOnly' ? 30 : 0;
  }

  private handleSaveError(error: any, message: string): void {
    this.isDataSaved = false;
    console.error(error);
    this._schedulerCommand.ShowMessage(message, MessagesTypes.error);
  }

  private saveCallOff(model: CalloffDto): void {
    this.isDataSaved = false;
    this._schedulerCommand
      .createNewCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isDataSaved = true)),
      )
      .subscribe({
        next: (response: CalloffDto) => this.handleSaveSuccess(response),
        error: (error) => this.handleSaveError(error, 'Error while saving the call-off.'),
      });
  }

  private handleSaveSuccess(response: CalloffDto): void {
    this.onAppointmentCreated.emit(this.mapCalloffResponseToAppointment(response));
    this.isVisible = false;
    this.onPopupClose.emit();
  }

  private mapCalloffResponseToAppointment(response: CalloffDto): any {
    return {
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
      ownerId: [response.staffid, response.ftc_staffid],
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
    };
  }
}
