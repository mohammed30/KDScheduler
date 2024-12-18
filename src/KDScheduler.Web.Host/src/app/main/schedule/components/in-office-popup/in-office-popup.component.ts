import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CallOffServiceProxy } from '@shared/service-proxies/service-proxies';
import { DxSchedulerComponent } from 'devextreme-angular';
import { DateTime } from 'luxon';
import { PopupInOffecDataModel } from '../../models/popup-inOffec-data-model';
import { CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { take } from 'rxjs';

@Component({
  selector: 'app-in-office-popup',
  templateUrl: './in-office-popup.component.html',
  styleUrls: ['./in-office-popup.component.css'],
})
export class InOfficePopupComponent {
  constructor(private _callOffServiceProxy: CallOffServiceProxy) {}
  @Input() isVisible: boolean = false;
  @Input() scheduler!: DxSchedulerComponent;
  @Output() onPopupClose = new EventEmitter<void>();
  @Output() onAppointmentCreated = new EventEmitter();
  @Input() popupData!: PopupInOffecDataModel;

  selectedOption: string = 'available';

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
    this.handleAppointmentScheduling(this.selectedOption);
    const model = new CreateOrEditCalloffDto();
    model.start_time = this.selectedOption === 'amOnly' ? 0 : this.selectedOption === 'pmOnly' ? 30 : 100;
    model.duration = this.selectedOption === 'amOnly' || this.selectedOption === 'pmOnly' ? 50 : 100;
    model.staffid = this.popupData.ownerId[0];
    model.typeid = this.popupData.typeId;
    model.datescheduled = DateTime.fromJSDate(this.popupData.startDate);
    model.status = this.popupData.status;
    model.staff = this.selectedOption;
    model.sitetext = this.selectedOption;
    model.created_by = this.selectedOption;
    model.requested_by = this.selectedOption;
    model.plot_description = this.selectedOption;
    model.service_description = this.selectedOption;
    model.am = this.selectedOption === 'amOnly';

    this._callOffServiceProxy
      .createOrEdit(model)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.onAppointmentCreated.emit();
          this.onCancel();
        },
        error: (error) => {
          debugger;
          console.error(error);
        },
      });
  }

  private handleAppointmentScheduling(option: string): void {
    if (!this.popupData) return;

    const { startDate, type, ownerId } = this.popupData;
    const schedulerInstance = this.scheduler.instance;

    const timeRanges: Record<string, { start: number; end: number }> = {
      allDay: { start: 8, end: 18 },
      amOnly: { start: 8, end: 12 },
      pmOnly: { start: 12, end: 18 },
    };

    if (option in timeRanges) {
      const { start, end } = timeRanges[option];
      const startTime = this.setTime(startDate, start);
      const endTime = this.setTime(startDate, end);
      this.createAppointment(schedulerInstance, type, startTime, endTime, ownerId);
    }
  }

  private setTime(baseDate: Date, hours: number): Date {
    const date = new Date(baseDate);
    date.setHours(hours, 0, 0, 0);
    return date;
  }

  private createAppointment(scheduler: any, text: string, startDate: Date, endDate: Date, ownerId: number[]): void {
    scheduler.addAppointment({
      text,
      startDate,
      endDate,
      ownerId,
    });
  }
}
