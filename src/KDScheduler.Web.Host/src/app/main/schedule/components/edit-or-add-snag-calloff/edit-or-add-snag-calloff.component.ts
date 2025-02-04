import { Component, EventEmitter, Input, Output } from '@angular/core';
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
export class EditOrAddSnagCalloffComponent {
  @Input() isPopupVisible: boolean;
  @Input() addNewSnag: boolean;
  @Output() onClose = new EventEmitter<{ appointment: Appointment; cancel: boolean }>();
  @Input() callOffData: Appointment;
  isSaving: boolean = false;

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
}
