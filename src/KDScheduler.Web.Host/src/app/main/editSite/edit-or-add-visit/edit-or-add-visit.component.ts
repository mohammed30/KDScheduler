import { Component, EventEmitter, Input, Output } from '@angular/core';
import { take } from 'rxjs';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { calloffUpdateModel } from '../models/calloff-model';
import { DateTime } from 'luxon';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { EditSiteAppServiceProxy } from '../editSite.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
// import { CallOffType } from '../../Enums/call-off-type';
// import { appointmentUpdateModel } from '../../models/calloff-model';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
// import { schedulerQueryService } from '../../services/scheduler-query.service';

@Component({
  selector: 'app-edit-or-add-visit',
  templateUrl: './edit-or-add-visit.component.html',
  styleUrls: ['./edit-or-add-visit.component.css'],
})
export class EditOrAddVisitComponent {
  @Input() isPopupVisible: boolean;
  @Input() siteName: string;

  addNewSiteVisit: boolean = true;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: calloffUpdateModel = {
      date: new Date(),
      staffId: 1,
      site: '444',
      siteId:'',
      endDate: new Date(),
      typeId: 2,
      startDate: new Date(),
      datescheduled: DateTime.fromJSDate(new Date()),
      callRef: 100,
      jobNotes: '',
      noOfStaff: 1,
      requestBy: '',
      otherJobs: '',
      otherPrice: 0,
      percentageOfDay: 0,
      fitToCancellation: false,
      duration: 0,
      title: '',
      hideSiteNotes: false,
      plots: '',
      hideSpecificationNotes: false,
      applicatorPrice: 0,
      am: false,
      status: 1,
      notes: '',
      start_time: 0,
      colors:'',
      index_staff_qty:0,
      requestedBy: 'string',
      sitetext: 'string',
      job_notes:'',
     next_available:'',
     customerName:''
    };
  isSaving: boolean = false;

 
  constructor(
    private _schedulerCommand: schedulerCommandService,private _schedulerQuery: schedulerQueryService,
        private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {}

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
      const model = new CalloffDto();
      model.am = this.callOffData.am;
      model.staffid = this.callOffData.staffId;
      model.sitetext = this.callOffData.site;
      model.typeid = this.callOffData.typeId;
      model.status = this.callOffData.status;
      model.callref = this.callOffData.callRef;
      model.duration = this.callOffData.duration;
      model.job_notes = this.callOffData.jobNotes;
      model.plot_description = this.callOffData.plots;
      model.requested_by = this.callOffData.requestBy;
      model.index_staff_qty = this.callOffData.noOfStaff;
      model.service_description = this.callOffData.title;
      model.totalprice = this.callOffData.applicatorPrice;
      model.datescheduled = this.callOffData.datescheduled;
      model.hide_site_notes = this.callOffData.hideSiteNotes;
      model.next_available = this.callOffData.fitToCancellation;
      model.hide_spec_notes = this.callOffData.hideSpecificationNotes;
      
    debugger; 
  if (this.addNewSiteVisit) {
    this._EditSiteAppServiceProxy
    .SaveNewCallOff(model)
    .pipe(take(1))
    .subscribe({
      next: () => {
        this._schedulerCommand.showMessageInPopup('Site visit add successfully', MessagesTypes.success);
        this.closePopup(true);
      },
      error: (error) => {
        this.isSaving = false;
        console.error('Failed to added Site visit', error);
        this._schedulerCommand.showMessageInPopup('Failed to add Site visit', MessagesTypes.error);
      },
      complete: () => {
        this.isSaving = false;
      },
    });
  
      } else {
        this._schedulerCommand
          .updateSnagCallOff(model)
          .pipe(take(1))
          .subscribe({
            next: () => {
              this._schedulerCommand.showMessageInPopup('Site visit updated successfully', MessagesTypes.success);
              this.closePopup(true);
            },
            error: (error) => {
              this.isSaving = false;
              console.error('Failed to update Site visit', error);
              this._schedulerCommand.showMessageInPopup('Failed to updated Site visit ', MessagesTypes.error);
            },
            complete: () => {
              this.isSaving = false;
            },
          });
      }
    }
  
    getType(typeId: number) {
      return this._EditSiteAppServiceProxy.getCallOfStatuse(typeId);
    }
  }
  