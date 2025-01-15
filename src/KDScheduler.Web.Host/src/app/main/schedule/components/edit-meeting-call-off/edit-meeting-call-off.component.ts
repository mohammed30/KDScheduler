import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import { Appointment, appointmentUpdateModel } from '../../models/calloff-model';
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
  @Output() onClose = new EventEmitter<Appointment>();
  @Input() callOffData: Appointment;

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
    onClick: () => this.closePopup(),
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
  constructor(private schedulerService: schedulerCommandService) {}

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

  closePopup(): void {
    this.isPopupVisible = false;
    this.onClose.emit(this.callOffData);
  }

  saveCallOff(): void {
    this.isSaving = true;
    const model = this.schedulerService.mapCalloffToAppointment(this.callOffData);

    this.schedulerService
      .updateSnagCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isSaving = false)),
      )
      .subscribe({
        next: () => {
          this.schedulerService.showMessageInPopup(
            `Meeting ${this.callOffData.callref} updated successfully`,
            MessagesTypes.success,
          );
          this.closePopup();
        },
        error: (error) => {
          console.error('Failed to update snag', error);
          this.schedulerService.showMessageInPopup('Failed to update snag', MessagesTypes.error);
        },
      });
  }
}
