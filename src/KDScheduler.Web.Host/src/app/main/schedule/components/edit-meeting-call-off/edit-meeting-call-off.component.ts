import { Component, EventEmitter, Input, Output } from '@angular/core';
import { appointmentUpdateModel } from '../../models/calloff-model';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { finalize, take } from 'rxjs';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-edit-meeting-call-off',
  templateUrl: './edit-meeting-call-off.component.html',
  styleUrls: ['./edit-meeting-call-off.component.css'],
})
export class EditMeetingCallOffComponent {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: appointmentUpdateModel;

  isSaving: boolean = false;
  constructor(private _schedulerCommand: schedulerCommandService) {}

  get startHour(): number {
    return this.callOffData.startDate.getHours();
  }
  set startHour(value: number) {
    this.callOffData.startDate.setHours(value);
    this.updateEndTime();
  }
  get startMinute(): number {
    return this.callOffData.startDate.getMinutes();
  }
  set startMinute(value: number) {
    this.callOffData.startDate.setMinutes(value);
    this.updateEndTime();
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

  callOffTypes = [
    { id: 'MEETING', text: 'MEETING' },
    { id: 'CUSTOMER CARE', text: 'CUSTOMER CARE' },
    { id: 'COSMETIC REPAIRS', text: 'COSMETIC REPAIRS' },
  ];

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.percentageOfDay / 100) * 10 * 60;
    const endDate = new Date(this.callOffData.startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);
    this.callOffData.endDate = endDate;
  }

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  saveCallOff() {
    this.isSaving = true;
    const model = this._schedulerCommand.mapAppointmentUpdateModelToCallOffDTO(this.callOffData);

    this._schedulerCommand
      .updateSnagCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isSaving = false)),
      )
      .subscribe({
        next: () => {
          this._schedulerCommand.showMessageInPopup('Snag updated successfully', MessagesTypes.success);
          this.closePopup(true);
        },
        error: (error) => {
          console.error('Failed to update snag', error);
          this._schedulerCommand.showMessageInPopup('Failed to update snag', MessagesTypes.error);
        },
      });
  }
}
