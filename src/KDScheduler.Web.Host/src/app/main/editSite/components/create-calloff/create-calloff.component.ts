
/* create-reminder.component.ts */
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CalloffDto, RemindersDto } from '@shared/service-proxies/service-proxies';
import { calloffUpdateModel, RemindersUpdateModel } from '../../models/calloff-model';
import { DxTabsModule, DxSelectBoxModule, DxMultiViewModule } from 'devextreme-angular';
import { EditSiteAppServiceProxy, Tab, TabService } from '../../editSite.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { DateTime } from 'luxon';
import { catchError, take, tap, throwError } from 'rxjs';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { StatusClassesSite, StatusClassesWithoutGradient } from '@app/main/schedule/Enums/status-classes';
@Component({
  selector: 'app-create-caloff',
  templateUrl: './create-calloff.component.html',
  styleUrls: ['./create-calloff.component.css'],
  providers: [TabService], 

})
export class CreateCalloffComponent implements OnInit {
showFullDescription(arg: any) {
throw new Error('Method not implemented.');
}
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  isSaving: boolean = false;
  @Output() MainGridUpdated: EventEmitter<void> = new EventEmitter<void>();

  // @Input() reminderData: RemindersUpdateModel;
  @Input() callOffData:calloffUpdateModel;
  employees: Tab[];
  newCallOffData: any;
  isShowCreateCreatCallOffpopupVisible : boolean = true;
  dataSourceExestingCalloff: any;
  dataSourcePartComplete: any;
  constructor(   private _schedulerCommand: schedulerCommandService,
      private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private TabService: TabService,public _schedulerUtilities: SchedulerUtilitiesService) {
    this.employees = TabService.getEmployees();
  }
  ngOnInit(): void {
    this.GetSitePartCompleteById(this.callOffData.siteId);
    this.GetSiteExestingCalloffById(this.callOffData.siteId);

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
    onClick: () => this.saveCallOff(),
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
  
// deleteReminder() {
//   if (!this.reminderData) {
//     console.error('Reminder data is missing.');
//     return;
// }
//     this._EditSiteAppServiceProxy.DeleteReminder(this.reminderData.callRef).subscribe({
//       next: (response) => {
//         // this._schedulerCommand.ShowMessage('Reminder added successfully.', MessagesTypes.success);
//         // this.isSaving = false;
//         // this.isPopupVisible = false;
//         // this.onClose.emit(true); 
//     },
//     error: (err) => {
//         // this._schedulerCommand.ShowMessage('Failed to save Reminder.', MessagesTypes.error);
//         // this.isSaving = false;
//     },
// });


// }
saveCallOff() {
  if (!this.callOffData) {
      console.error('Call Off data is missing.');
      return;
  }

  this.isSaving = true; 
  this.callOffData.status = 4;

  const model = new CalloffDto();
  model.am = this.callOffData.am;
  model.staffid = this.callOffData.staffId;
  model.sitetext = this.callOffData.site;
  model.typeid = this.callOffData.typeId;
  model.status = this.callOffData.status;
  // model.callref = this.callOffData.callRef;
  model.callref = 0;
  model.duration = this.callOffData.duration;
  model.job_notes = this.callOffData.jobNotes || '';
  model.plot_description = this.callOffData.plots;
  model.requested_by = this.callOffData.requestBy;
  model.index_staff_qty = this.callOffData.noOfStaff|| 1;
  model.service_description = this.callOffData.title;
  model.totalprice = this.callOffData.applicatorPrice;
  model.datescheduled = this.callOffData.datescheduled;
  model.hide_site_notes = this.callOffData.hideSiteNotes;
  model.next_available = this.callOffData.fitToCancellation;
  model.hide_spec_notes = this.callOffData.hideSpecificationNotes;
  model.siteid = Number(this.callOffData.siteId);
  model.service_description = this.callOffData.service_description || '';



  this._EditSiteAppServiceProxy.SaveNewCallOffe(model)
    .pipe(
      take(1),
      tap((newSavedCalloff: any) => {
        console.log('Call Off saved:', newSavedCalloff);
        this._schedulerCommand.ShowMessage(`Call Off saved successfully`, MessagesTypes.success);

        const callref = newSavedCalloff?.result?.callref;
        if (!callref) {
          console.error('CallRef is missing from the response.');
          return;
        }
        const plotserviceId = this.callOffData.targetCellsData;
        console.log(plotserviceId);
        this._EditSiteAppServiceProxy.UpdatePlotServiceCallOffs(plotserviceId, callref)
          .pipe(take(1))
          .subscribe({
            next: () => {
              // console.log('UpdatePlotServiceCallOff executed successfully.');
              this.isSaving = false;
              this.isPopupVisible = false;
              this.onClose.emit(true); 
              this.MainGridUpdated.emit();
            },
            error: (updateError) => {
              console.error('Error updating plot service call-off:', updateError);
              this._schedulerCommand.ShowMessage('Failed to update Call Off.', MessagesTypes.error);
            }
          });

      }),
      catchError(error => {
        console.error('Error saving Call Off:', error);
        this._schedulerCommand.ShowMessage('Failed to save Call Off.', MessagesTypes.error);
        return throwError(() => error);
      })
    )
    .subscribe({
      next: () => {
        this.isSaving = false;
      },
      error: () => {
        this.isSaving = false;
      }
    });
}

extractSecondValue(displayValue: any): string | null {
  // If it's not a string, return null (or do something else appropriate)
  if (typeof displayValue !== 'string') {
    return null;
  }
  
  const parts = displayValue.split(';');
  return parts.length > 1 ? parts[1] : null;
}

// extractSecondValuesArray(displayValues: (string | null | undefined)[]): string[] {
//   return (displayValues || [])
//     .map(value => (typeof value === 'string' ? value.split(';')[1] : null)) // Ensures value is a string
//     .filter((value): value is string => value !== null);
// }
extractSecondValuesArray(cellsData: { cellValue: string }[]): string[] {
  return (cellsData || [])
    .map(cell => cell.cellValue) // Extract the `cellValue` property
    .map(value => (typeof value === 'string' ? value.split(';')[1] : null)) // Extract the second value
    .filter((value): value is string => value !== null); // Filter out null values
}
getGradientColor(decimal: number): string {
  const B = Math.floor(decimal / (256 * 256));
  const G = Math.floor((decimal - B * 256 * 256) / 256);
  const R = decimal - B * 256 * 256 - G * 256;
  return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
}
} 
