import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { appointmentUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-edit-meeting-call-off',
  templateUrl: './edit-meeting-call-off.component.html',
  styleUrls: ['./edit-meeting-call-off.component.css'],
})
export class EditMeetingCallOffComponent {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter();
  @Input() callOffData: appointmentUpdateModel;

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
    onClick: () => {
      this.isPopupVisible = false;
      this.onClose.emit();
    },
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
    { id: 8, text: 'Task' },
    { id: 6, text: '"MEETING' },
    { id: 7, text: 'COSMETIC REPAIRS' },
  ];
  constructor() {}

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.percentageOfDay / 100) * 10 * 60;
    const endDate = new Date(this.callOffData.startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);
    this.callOffData.endDate = endDate;
  }

  saveCallOff() {
    // Save logic
    console.log(this.callOffData);
    this.onClose.emit();
  }
}
