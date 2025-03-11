import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { catchError, forkJoin, of, take } from 'rxjs';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { CallOffType } from '@app/main/schedule/Enums/call-off-type';
import { calloffUpdateModel } from '../../models/calloff-model';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';

@Component({
  selector: 'app-add-snag',
  templateUrl: './add-snag.component.html',
  styleUrls: ['./add-snag.component.css'],
  providers: [schedulerCommandService],
})
export class AddSnagComponent implements OnInit {
  addNewSnag: boolean = true;
  @Input() isPopupVisible: boolean;
  @Input() siteId: string;
  @Input() siteName: string;
  @Output() onClose = new EventEmitter<boolean>();
  isAddSnagPopupVisible: boolean = true;
  @Input() callOffData: calloffUpdateModel;

  isSaving: boolean = false;
  selectedPlots: string[] = [];
  isAllDataLoaded: boolean = false;
  originalDuration: number;
  plotsList: string[] = [];
  originalCallOffs: CalloffDto[] = [];
  callOffTypes = [
    { id: CallOffType.Snag, text: 'Snag' },
    { id: CallOffType.Extra, text: 'Extras' },
    { id: CallOffType.SnagExtra, text: 'Snag + Extra' },
  ];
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
  constructor(
    private _schedulerCommand: schedulerCommandService,
    private _schedulerQuery: schedulerQueryService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {}
  ngOnInit(): void {
    this.initializeData();
  }

  private initializeData(): void {
    this.selectedPlots = this.callOffData.plot_description.trim().split(',');
    this.originalDuration = this.callOffData.duration;
    const siteId = Number(this.callOffData.siteId);

    forkJoin({
      plots: this._schedulerQuery.getPlots(siteId).pipe(take(1)),
      originalCallOffs: this._schedulerQuery.getOriginalCallOffs(siteId).pipe(take(1)),
    })
      .pipe(
        catchError((error) => {
          console.error('Error loading data:', error);
          return of({ plots: [], originalCallOffs: [] });
        }),
      )
      .subscribe(({ plots, originalCallOffs }) => {
        this.plotsList = plots;
        this.originalCallOffs = originalCallOffs;
        this.isAllDataLoaded = true;
      });
  }

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  save(): void {
    if (this.isSaving) return;
    this.isSaving = true;
    const model = new CalloffDto();
    model.am = this.callOffData.am;
    model.siteid = +this.callOffData.siteId;
    model.staffid = this.callOffData.staffId;
    model.sitetext = this.callOffData.site;
    model.typeid = this.callOffData.typeId;
    model.status = this.callOffData.status;
    model.callref = this.callOffData.callRef;
    model.duration = this.callOffData.duration;
    model.job_notes = this.callOffData.jobNotes;
    model.plot_description = this.selectedPlots.join(', ');
    model.requested_by = this.callOffData.requestBy;
    model.index_staff_qty = this.callOffData.noOfStaff;
    model.service_description = this.callOffData.title;
    model.totalprice = this.callOffData.applicatorPrice;
    model.datescheduled = this.callOffData.datescheduled;
    model.hide_site_notes = this.callOffData.hideSiteNotes;
    model.next_available = this.callOffData.fitToCancellation;
    model.hide_spec_notes = this.callOffData.hideSpecificationNotes;

    if (this.addNewSnag) {
      this._EditSiteAppServiceProxy
        .SaveNewCallOff(model, this.callOffData.originalCallOffId)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.ShowMessage('Snag added successfully', MessagesTypes.success);
            this.closePopup(true);
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Failed to added snag', error);
            this._schedulerCommand.ShowMessage('Failed to added snag', MessagesTypes.error);
          },
          complete: () => {
            this.isSaving = false;
          },
        });
    } else {
      this._schedulerCommand
        .updateSnagCallOff(model, this.callOffData.originalCallOffId)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.ShowMessage('Snag updated successfully', MessagesTypes.success);
            this.closePopup(true);
          },
          error: (error) => {
            this.isSaving = false;
            console.error('Failed to update snag', error);
            this._schedulerCommand.ShowMessage('Failed to update snag', MessagesTypes.error);
          },
          complete: () => {
            this.isSaving = false;
          },
        });
    }
  }

  formatCallOffText = (callOff: CalloffDto) => {
    return callOff ? `${callOff.callref} - ${callOff.service_description}` : '';
  };

  getType(typeId: number) {
    return this._EditSiteAppServiceProxy.getCallOfStatuse(typeId);
  }
}
