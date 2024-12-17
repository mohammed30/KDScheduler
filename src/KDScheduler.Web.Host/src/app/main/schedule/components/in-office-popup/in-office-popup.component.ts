import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { CreateOrEditCalloffDto } from '@shared/service-proxies/service-proxies';
import { DxSchedulerComponent } from 'devextreme-angular';

@Component({
  selector: 'app-in-office-popup',
  templateUrl: './in-office-popup.component.html',
  styleUrls: ['./in-office-popup.component.css'],
})
export class InOfficePopupComponent {
  @Input() isVisible: boolean = false;
  @Input() scheduler!: DxSchedulerComponent;
  @Input() popupData: { startDate: Date; type: string };
  @Output() onPopupClose = new EventEmitter();

  selectedOption: string = 'available';

  onCancel(): void {
    this.isVisible = false;
    this.onPopupClose.emit();
  }

  onSave(): void {
    this.onPopupInOfficeClose(this.selectedOption);
  }

  onPopupInOfficeClose(result: string | null): void {
    this.isVisible = false;
    this.onPopupClose.emit();
    if (result) this.handleAppointmentScheduling(result, this.popupData!.startDate);
    this.popupData = null;
  }

  handleAppointmentScheduling(option: string, startDate: Date): void {
    const scheduler = this.scheduler.instance;
    let startTime = new Date(startDate);
    let endTime = new Date(startDate);

    switch (option) {
      case 'allDay':
        // Update for the full day (8:00 AM - 6:00 PM)
        endTime.setHours(18, 0, 0, 0);
        startTime.setHours(8, 0, 0, 0);
        scheduler.showAppointmentPopup(
          {
            text: this.popupData.type,
            endDate: endTime,
            startDate: startTime,
            description: 'All day',
          },
          true,
        );
        break;
      case 'amOnly':
        // Morning session (8:00 AM - 12:00 PM)
        endTime.setHours(12, 0, 0, 0);
        startTime.setHours(8, 0, 0, 0);
        scheduler.showAppointmentPopup(
          {
            text: this.popupData.type,
            endDate: endTime,
            startDate: startTime,
          },
          true,
        );
        break;
      case 'pmOnly':
        // Afternoon session (1:00 PM - 6:00 PM)
        endTime.setHours(18, 0, 0, 0);
        startTime.setHours(13, 0, 0, 0);
        scheduler.showAppointmentPopup(
          {
            text: this.popupData.type,
            endDate: endTime,
            startDate: startTime,
          },
          true,
        );
        break;
      case 'available':
        // No specific slot selected, no action
        break;
    }
  }

  addCallOff(startTime: Date, endTime: Date): void {
    const model = new CreateOrEditCalloffDto();
    model.start_time = startTime.getTime();
    model.created_by = '';
    model.callref = 0;
    model.duration = endTime.getTime() - startTime.getTime();
    //model.datescheduled = startTime.getda;
  }
}
