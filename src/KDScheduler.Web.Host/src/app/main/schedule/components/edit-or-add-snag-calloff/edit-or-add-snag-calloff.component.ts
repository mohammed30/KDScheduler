import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { take } from 'rxjs';
import { CallOffType } from '../../Enums/call-off-type';
import { Appointment, appointmentUpdateModel } from '../../models/calloff-model';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { SchedulerMapperService } from '../../services/scheduler-mapper.service';

@Component({
  selector: 'app-edit-or-add-snag-calloff',
  templateUrl: './edit-or-add-snag-calloff.component.html',
  styleUrls: ['./edit-or-add-snag-calloff.component.css'],
})
export class EditOrAddSnagCalloffComponent implements OnInit {
  @Input() isPopupVisible: boolean;
  @Input() addNewSnag: boolean;
  @Output() onClose = new EventEmitter<{ appointment: Appointment; cancel: boolean }>();
  @Input() callOffData: Appointment;
  isSaving: boolean = false;
  originalDuration: number;

  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extras' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
    private _schedulerUtilities: SchedulerUtilitiesService,
  ) {}

  ngOnInit(): void {
    this.originalDuration = this.callOffData.duration;
  }

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(true),
  };

  saveButtonOptions = {
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => this.save(),
    icon: () => (this.isSaving ? 'spinner' : 'check'),
  };

  closePopup(cancel: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit({ appointment: this.callOffData, cancel: cancel });
  }

  save(): void {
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
    if (this.isSaving) return;

    this.isSaving = true;
    const model = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(this.callOffData);

    if (this.addNewSnag) {
    } else {
      this._schedulerCommand
        .updateSnagCallOff(model)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerUtilities.showSuccessMessage(`Call Off ${this.callOffData.callref} Updated Successfully`);

            this.closePopup(false);
          },
          error: (error) => {
            console.error('Failed to update snag', error);
            this._schedulerUtilities.showErrorMessage('Failed to update snag');
          },
          complete: () => {
            this.isSaving = false;
          },
        });
    }
  }

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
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
    } else this.callOffData.endDate = endDate;
  }
}
