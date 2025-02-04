
/* create-reminder.component.ts */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RemindersDto } from '@shared/service-proxies/service-proxies';
import { RemindersUpdateModel } from '../../models/calloff-model';
import { DxTabsModule, DxSelectBoxModule, DxMultiViewModule } from 'devextreme-angular';
import { EditSiteAppServiceProxy, Tab, TabService } from '../../editSite.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { DateTime } from 'luxon';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
@Component({
  selector: 'app-create-reminder',
  templateUrl: './create-reminder.component.html',
  styleUrls: ['./create-reminder.component.css'],
  providers: [TabService], 

})
export class CreateReminderComponent implements OnInit {
showFullDescription(arg: any) {
throw new Error('Method not implemented.');
}
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  isSaving: boolean = false;
  @Input() reminderData: RemindersUpdateModel;
  employees: Tab[];
  isShowCreateReminderpopupVisible : boolean = true;
  dataSourceAuditLog: any;

  constructor(   private _schedulerCommand: schedulerCommandService,
      private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private TabService: TabService) {
    this.employees = TabService.getEmployees();
  }
  ngOnInit(): void {
    this.GetAuditLogForSite('544'); 
  }
  GetAuditLogForSite(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetAuditLogForSite(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                // console.log(itemsArray, "itemsArrayGetSiteContact");
                this.dataSourceAuditLog = itemsArray.map((item) => item.calloff);
                console.log(this.dataSourceAuditLog, "this.dataSourceAuditLog");
            },
        });
}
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
    onClick: () => this.saveReminder(),
    icon: () => (this.isSaving ? 'spinner' : 'check'),
  };
  isDrawerOpen: any;
  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
        console.log('Drawer toggled:', this.isDrawerOpen); // Debugging
  }
  cancel() {
    this.isPopupVisible = false;
  }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  saveReminder() {
    if (!this.reminderData) {
        console.error('Reminder data is missing.');
        return;
    }

    this.isSaving = true; // Show loading state
    const model = new RemindersDto({
      id: 0,  // Assuming a new reminder (adjust if needed)
      reference: 13002,  // Provide a reference number (adjust accordingly)
      date: this.reminderData.targetDate ? DateTime.fromJSDate(this.reminderData.targetDate) : DateTime.now(),
      type: 'Calloff', // Example: adjust based on your logic
      description: this.reminderData.reminderMessage || '',
      notes: this.reminderData.notes || '',
      deleted: false,
      ignore: false,
      remove: false,
      repeat: false
  });
 
    // Send the correct DTO to the backend
    this._EditSiteAppServiceProxy.createReminder(model).subscribe({
        next: (response) => {
            this._schedulerCommand.ShowMessage('Reminder added successfully.', MessagesTypes.success);
            this.isSaving = false;
            this.isPopupVisible = false;
            this.onClose.emit(true); // Emit event to parent if needed
        },
        error: (err) => {
            // console.error('Error saving reminder:', err);
            this._schedulerCommand.ShowMessage('Failed to save Reminder.', MessagesTypes.error);

            this.isSaving = false;
        },
    });
}

}