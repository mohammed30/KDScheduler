import { Component, EventEmitter, Input, Output } from '@angular/core';
import { take } from 'rxjs';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { EditSiteAppServiceProxy } from '../../editSite.service';
// import { CallOffType } from '../../Enums/call-off-type';
// import { appointmentUpdateModel } from '../../models/calloff-model';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
// import { schedulerQueryService } from '../../services/scheduler-query.service';

@Component({
  selector: 'app-add-snag',
  templateUrl: './add-snag.component.html',
  styleUrls: ['./add-snag.component.css'],
})
export class AddSnagComponent {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  isAddSnagPopupVisible : boolean = true;
  // @Input() callOffData: appointmentUpdateModel;
  // @Input() addNewSnag: boolean;

  isSaving: boolean = false;

  // callOffTypes = [
  //   { id: CallOffType.Snag, text: 'Snag' },
  //   { id: CallOffType.Extra, text: 'Extras' },
  //   { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  // ];
  constructor(
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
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

    // this.isSaving = true;
    // const model = new CalloffDto();
    // model.am = this.callOffData.am;
    // model.staffid = this.callOffData.staffId;
    // model.sitetext = this.callOffData.site;
    // model.typeid = this.callOffData.typeId;
    // model.status = this.callOffData.status;
    // model.callref = this.callOffData.callRef;
    // model.duration = this.callOffData.duration;
    // model.job_notes = this.callOffData.jobNotes;
    // model.plot_description = this.callOffData.plots;
    // model.requested_by = this.callOffData.requestBy;
    // model.index_staff_qty = this.callOffData.noOfStaff;
    // model.service_description = this.callOffData.title;
    // model.totalprice = this.callOffData.applicatorPrice;
    // model.datescheduled = this.callOffData.datescheduled;
    // model.hide_site_notes = this.callOffData.hideSiteNotes;
    // model.next_available = this.callOffData.fitToCancellation;
    // model.hide_spec_notes = this.callOffData.hideSpecificationNotes;

    // if (this.addNewSnag) {
    // } else {
    //   this._schedulerCommand
    //     .updateSnagCallOff(model)
    //     .pipe(take(1))
    //     .subscribe({
    //       next: () => {
    //         this._schedulerCommand.showMessageInPopup('Snag updated successfully', false, false);
    //         this.closePopup(true);
    //       },
    //       error: (error) => {
    //         this.isSaving = false;
    //         console.error('Failed to update snag', error);
    //         this._schedulerCommand.showMessageInPopup('Failed to update snag', true);
    //       },
    //       complete: () => {
    //         this.isSaving = false;
    //       },
    //     });
    // }
  }

  // getType(typeId: number) {
  //   return this._schedulerQuery.getType(typeId);
  // }
}
