import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { Appointment, appointmentUpdateModel } from '../../models/calloff-model';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { finalize, take } from 'rxjs';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { SchedulerMapperService } from '../../services/scheduler-mapper.service';

@Component({
  selector: 'app-edit-meeting-call-off',
  templateUrl: './edit-meeting-call-off.component.html',
  styleUrls: ['./edit-meeting-call-off.component.css'],
})
export class EditMeetingCallOffComponent implements OnInit {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<{ appointment: Appointment; cancel: boolean }>();
  @Input() callOffData: Appointment;

  isSaving = false;
  originalDuration: number;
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
    onClick: () => this.closePopup(true),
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
    private _schedulerMapper: SchedulerMapperService,
    private schedulerService: schedulerCommandService,
    private _schedulerUtilities: SchedulerUtilitiesService,
  ) {}

  ngOnInit(): void {
    this.originalDuration = this.callOffData.duration;
  }

  private updateDateProperty(
    dateProp: keyof Pick<appointmentUpdateModel, 'startDate' | 'endDate'>,
    setter: keyof Omit<Date, 'toJSON' | 'toISOString' | 'toUTCString' | 'toString'>,
    value: number,
  ): void {
    const currentDate = this.callOffData[dateProp];
    if (currentDate instanceof Date) {
      const updatedDate = new Date(currentDate);
      if (typeof updatedDate[setter] === 'function') {
        (updatedDate[setter] as (val: number) => void)(value);
        this.callOffData[dateProp] = updatedDate;
        this.updateEndTime();
      } else {
        this._schedulerUtilities.showErrorMessage(`Invalid setter: ${String(setter)} is not a function on Date.`);
      }
    } else {
      this._schedulerUtilities.showErrorMessage(`Invalid date property: ${dateProp} is not a Date instance.`);
    }
  }

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.duration / 100) * 10 * 60;
    const workingDayStartHour = 8;
    const workingDayEndHour = 18;
    const startDate = new Date(this.callOffData.startDate);

    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);

    const endOfDay = new Date(startDate);
    endOfDay.setHours(workingDayEndHour, 0, 0, 0);

    if (endDate > endOfDay) {
      const overflowMinutes = (endDate.getTime() - endOfDay.getTime()) / (1000 * 60);
      const nextWorkingDay = new Date(startDate);
      nextWorkingDay.setDate(startDate.getDate() + 1);
      nextWorkingDay.setHours(workingDayStartHour, 0, 0, 0);

      nextWorkingDay.setMinutes(nextWorkingDay.getMinutes() + overflowMinutes);
      this.callOffData.endDate = nextWorkingDay;
    } else {
      this.callOffData.endDate = endDate;
    }
  }

  closePopup(cancel: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit({ appointment: this.callOffData, cancel: cancel });
  }

  saveCallOff(): void {
    const ownerId = this.callOffData.isGhost ? this.callOffData.ownerId[1] : this.callOffData.ownerId[0];
    if (
      this._schedulerUtilities.checkForOverlap(
        this.callOffData.startDate,
        this.callOffData.endDate,
        ownerId,
        this.callOffData.id,
      )
    ) {
      this._schedulerUtilities.showErrorMessage('This time slot is already occupied. Please choose another slot.');
      this.callOffData.duration = this.originalDuration;
      return;
    }
    this.isSaving = true;
    const model = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(this.callOffData);

    this.schedulerService
      .updateSnagCallOff(model)
      .pipe(
        take(1),
        finalize(() => (this.isSaving = false)),
      )
      .subscribe({
        next: () => {
          this._schedulerUtilities.showSuccessMessage(`Meeting ${this.callOffData.callref} updated successfully`);
          this.closePopup(false);
        },
        error: (error) => {
          console.error('Failed to update snag', error);
          this._schedulerUtilities.showErrorMessage('Failed to update snag');
        },
      });
  }
}
