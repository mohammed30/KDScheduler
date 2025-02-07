
/* create-reminder.component.ts */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { RemindersDto } from '@shared/service-proxies/service-proxies';
import { RemindersUpdateModel } from '../../models/calloff-model';
import { DxTabsModule, DxSelectBoxModule, DxMultiViewModule } from 'devextreme-angular';
import { EditSiteAppServiceProxy, Tab, TabService } from '../../editSite.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { DateTime } from 'luxon';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { StatusClassesSite, StatusClassesWithoutGradient } from '@app/main/schedule/Enums/status-classes';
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
  @Output() MainGridUpdated: EventEmitter<void> = new EventEmitter<void>();

  @Input() reminderData: RemindersUpdateModel;
  employees: Tab[];
  isShowCreateReminderpopupVisible : boolean = true;
  dataSourceExestingCalloff: any;
  dataSourcePartComplete: any;
  constructor(   private _schedulerCommand: schedulerCommandService,
      private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private TabService: TabService,public _schedulerUtilities: SchedulerUtilitiesService) {
    this.employees = TabService.getEmployees();
  }
  ngOnInit(): void {
    this.GetSitePartCompleteById(this.reminderData.siteid);
    this.GetSiteExestingCalloffById(this.reminderData.siteid);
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
   onRowPrepared(e: any): void {
       if (e.rowType === 'data') {
         const status = e.data.status;
         const typeId = e.data.typeId;
   
         e.rowElement.classList.remove(...Object.values(StatusClassesSite).flatMap((cls) => cls.split(' ')));
         const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId);
         colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
       }
     }
     getCallOffTypeName(typeIdObj: { typeid?: number }): string {
      const callOffTypeMap = {
        0: 'CallOff',
        1: 'Snag',
        2: 'SiteVisit',
        3: 'Extra',
        4: 'SnagExtra',
        5: 'Meeting',
        6: 'InOffice',
        7: 'SickAndHoliday',
        9: 'SnagCallOff',
        10: 'UnAvailable'
      };
    
      return typeIdObj && typeIdObj.typeid !== undefined 
        ? callOffTypeMap[typeIdObj.typeid] || 'Unknown' 
        : 'Unknown';
    }
    
  GetSitePartCompleteById(siteId: string) {
     this._EditSiteAppServiceProxy.GetSitePartCompleteById(siteId).subscribe({
      next: (response) => {
        const itemsArray = response.body.result.items;
        this.dataSourcePartComplete = itemsArray.map((item) => item.calloff);
        console.log(this.dataSourcePartComplete, "this.dataSourcePartComplete5");
      },
      error: (err) => {
          console.error('Error saving reminder:', err);
      },
  });
}
GetSiteExestingCalloffById(siteId: string) {
  this._EditSiteAppServiceProxy.GetSiteExestingCalloffById(siteId).subscribe({
   next: (response) => {
     const itemsArray = response.body.result.items;
     this.dataSourceExestingCalloff = itemsArray.map((item) => item.calloff);
     console.log(this.dataSourceExestingCalloff, "this.dataSourceExestingCalloff");
   },
   error: (err) => {
       console.error('Error saving reminder:', err);
   },
});
}
  
deleteReminder() {
  if (!this.reminderData) {
    console.error('Reminder data is missing.');
    return;
}
    this._EditSiteAppServiceProxy.DeleteReminder(this.reminderData.callRef).subscribe({
      next: (response) => {
        // this._schedulerCommand.ShowMessage('Reminder added successfully.', MessagesTypes.success);
        // this.isSaving = false;
        // this.isPopupVisible = false;
        // this.onClose.emit(true); 
    },
    error: (err) => {
        // this._schedulerCommand.ShowMessage('Failed to save Reminder.', MessagesTypes.error);
        // this.isSaving = false;
    },
});


}
  saveReminder() {
    if (!this.reminderData) {
        console.error('Reminder data is missing.');
        return;
    }

    this.isSaving = true; 
    const model = new RemindersDto({
      id: 0,  
      reference: this.reminderData.callRef, 
      date: this.reminderData.targetDate ? DateTime.fromJSDate(this.reminderData.targetDate) : DateTime.now(),
      type: 'Calloff',
      description: this.reminderData.reminderMessage || '',
      notes: this.reminderData.notes || '',
      deleted: false,
      ignore: false,
      remove: false,
      repeat: false
  });
    this._EditSiteAppServiceProxy.createReminder(model).subscribe({
        next: (response) => {
            this._schedulerCommand.ShowMessage('Reminder added successfully.', MessagesTypes.success);
            this.isSaving = false;
            this.isPopupVisible = false;
            this.onClose.emit(true); 
            this.MainGridUpdated.emit();
        },
        error: (err) => {
            this._schedulerCommand.ShowMessage('Failed to save Reminder.', MessagesTypes.error);

            this.isSaving = false;
        },
    });
}

}