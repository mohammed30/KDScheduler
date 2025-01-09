import { Component, EventEmitter, Input, Output } from '@angular/core';
import { take } from 'rxjs';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { CallOffType } from '../../Enums/call-off-type';
import { appointmentUpdateModel } from '../../models/calloff-model';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-edit-or-add-snag-calloff',
  templateUrl: './edit-or-add-snag-calloff.component.html',
  styleUrls: ['./edit-or-add-snag-calloff.component.css'],
})
export class EditOrAddSnagCalloffComponent {
  @Input() isPopupVisible: boolean;
  @Input() callOffData: appointmentUpdateModel;
  @Input() addNewSnag: boolean;
  @Output() onClose = new EventEmitter<boolean>();

  isSaving: boolean = false;

  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extras' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };

  saveButtonOptions = {
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => this.save(),
    icon: () => (this.isSaving ? 'spinner' : 'check'),
  };

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  save(): void {
    if (this.isSaving) return;

    this.isSaving = true;
    const model = this._schedulerCommand.mapAppointmentUpdateModelToCallOffDTO(this.callOffData);

    if (this.addNewSnag) {
    } else {
      this._schedulerCommand
        .updateSnagCallOff(model)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.showMessageInPopup('Snag updated successfully', MessagesTypes.success);
            this.closePopup(true);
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

  getType(typeId: number) {
    return this._schedulerQuery.getType(typeId);
  }
}
