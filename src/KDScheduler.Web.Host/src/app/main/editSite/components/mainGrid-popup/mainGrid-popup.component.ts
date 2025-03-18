import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { finalize, take } from 'rxjs';
import { CalloffDto } from '@shared/service-proxies/service-proxies';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { CallOffType } from '@app/main/schedule/Enums/call-off-type';
import { calloffUpdateModel } from '../../models/calloff-model';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { DateTime } from 'luxon';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
@Component({
  selector: 'app-mainGrid-popup',
  templateUrl: './mainGrid-popup.component.html',
  styleUrls: ['./mainGrid-popup.component.css'],
  providers: [EditSiteAppServiceProxy],
})
export class MainGridComponent implements OnInit, OnChanges {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  isDoubleClickPopupVisible: boolean = true;
  isShowEditCalloffpopupVisible: boolean = false;
  isAuditLogPopupVisiblepopup: boolean = false;
  isShowAuditLogCalloffpopupVisible: boolean = false;
  @Input() popupData: any;
  callOffData: calloffUpdateModel;
  plotId: string = '0';
  calloffId: number = 0;
  isSaving: boolean = false;
  CalloffDataSource: any;
  callRef: number;
  CalloffIdDataSource: any;
  constructor(
    private _schedulerCommand: schedulerCommandService,
    private _schedulerQuery: schedulerQueryService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {}
  ngOnInit(): void {
    debugger;
    var displayValue = this.popupData;
    this.callOffData = {
      originalCallOffId: 0,
      date: new Date(),
      staffId: 1,
      staffNumber: '',
      site: '',
      endDate: new Date(),
      typeId: 1,
      startDate: new Date(),
      datescheduled: DateTime.fromJSDate(new Date()),
      callRef: 0,
      jobNotes: '',
      noOfStaff: 1,
      requestBy: '',
      otherJobs: '',
      otherPrice: 0,
      percentageOfDay: 0,
      fitToCancellation: false,
      duration: 0,
      colors: '',
      title: '',
      hideSiteNotes: false,
      plots: '',
      hideSpecificationNotes: false,
      applicatorPrice: 0,
      am: false,
      status: 1,
      notes: '',
      start_time: 0,
      siteId: '',
      index_staff_qty: 0,
      requestedBy: '',
      sitetext: '',
      job_notes: '',
      next_available: '',
      customerName: '',
      address: '',
      Reason: '',
      plot_description: '',
      service_description: '',
      description: '',
      notesprice: 0,
      totalValue: 0,
      targetCellData: '',
      targetCellsData: [],
    };
    const cellValue = this.extractSecondValue(displayValue);
    this.callRef = Number(cellValue);
    this.GetCalloffDetails(cellValue);
    //  this.calloffId =Number(this.GetCalloffId(this.callRef.toString()));
  }
  ngOnChanges(): void {
    var displayValue = this.popupData;
    this.callOffData = {
      originalCallOffId: 0,
      date: new Date(),
      staffId: 1,
      staffNumber: '',
      site: '',
      endDate: new Date(),
      typeId: 1,
      startDate: new Date(),
      datescheduled: DateTime.fromJSDate(new Date()),
      callRef: 0,
      jobNotes: '',
      noOfStaff: 1,
      requestBy: '',
      otherJobs: '',
      otherPrice: 0,
      percentageOfDay: 0,
      fitToCancellation: false,
      duration: 0,
      colors: '',
      title: '',
      hideSiteNotes: false,
      plots: '',
      hideSpecificationNotes: false,
      applicatorPrice: 0,
      am: false,
      status: 1,
      notes: '',
      start_time: 0,
      siteId: '',
      index_staff_qty: 0,
      requestedBy: '',
      sitetext: '',
      job_notes: '',
      next_available: '',
      customerName: '',
      address: '',
      Reason: '',
      plot_description: '',
      service_description: '',
      description: '',
      notesprice: 0,
      totalValue: 0,
      targetCellData: '',
      targetCellsData: [],
    };
    const cellValue = this.extractSecondValue(displayValue);
    this.GetCalloffDetails(cellValue);
  }
  GetCalloffDetails(calloffid: string) {
    this._EditSiteAppServiceProxy
      .GetCalloffDetails(calloffid)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          this.CalloffDataSource = itemsArray.map((item) => item.calloff);
          // console.log(this.CalloffDataSource , "this.CalloffDataSource ");
          this.callOffData.callRef = Number(this.CalloffDataSource[0]?.callref);
          this.callOffData.datescheduled = this.CalloffDataSource[0]?.datescheduled;
          this.callOffData.requestedBy = this.CalloffDataSource[0]?.requested_by;
          this.callOffData.noOfStaff = this.CalloffDataSource[0]?.index_staff_number;
          this.callOffData.sitetext = this.CalloffDataSource[0]?.sitetext;
          this.callOffData.date = this.CalloffDataSource[0]?.date_created;
          this.callOffData.otherJobs = this.CalloffDataSource[0]?.job_notes;
          this.callOffData.otherPrice = this.CalloffDataSource[0]?.totalprice;
          this.callOffData.fitToCancellation = this.CalloffDataSource[0]?.date_created;
          this.callOffData.am = this.CalloffDataSource[0]?.am;
          this.callOffData.notes = this.CalloffDataSource[0]?.notes;
          this.callRef = Number(this.CalloffDataSource[0]?.callref);
          this.calloffId = Number(this.CalloffDataSource[0]?.id);
        },
      });
  }
  showEditCalloff() {
    this.isShowEditCalloffpopupVisible = true;
  }
  ShowAddEditNote() {
    this.isAuditLogPopupVisiblepopup = true;
  }
  ShowAuditLog() {
    this.isShowAuditLogCalloffpopupVisible = true;
  }
  extractThirdValue(displayValue: string | null | undefined): string | null {
    if (typeof displayValue === 'undefined' || displayValue === null || displayValue.startsWith('0;')) {
      return null;
    }
    const parts = displayValue.split(';');
    return parts.length > 1 ? parts[2] : null;
  }
  extractSecondValue(displayValue: string | null | undefined): string | null {
    if (typeof displayValue === 'undefined' || displayValue === null || displayValue.startsWith('0;')) {
      return null;
    }
    const parts = displayValue.split(';');
    return parts.length > 1 ? parts[1] : null;
  }
  onCloseAuditLogPopup() {
    this.isAuditLogPopupVisiblepopup = false;
  }
  getStatusDescription(status: number): string {
    switch (status) {
      case 0:
        return '*UnAssigned*';
      case 2:
        return 'Unauthorised';
      case 4:
        return 'UnAssigned';
      case 5:
        return 'Reminder';
      case 6:
        return 'Assigned';
      case 7:
        return 'Part Assigned';
      case 8:
        return 'Confirmed';
      case 9:
        return 'Part Complete';
      case 10:
        return 'Complete';
      case 11:
        return 'Complete (Split)';
      default:
        return 'Unknown'; // Default case
    }
  }
  getPopupBackgroundColor(): string {
    if (this.CalloffDataSource && this.CalloffDataSource.length > 0) {
      switch (this.CalloffDataSource[0]?.status) {
        case 0:
          return '#FFC8C8';
        case 2:
          return '#C8FFC8';
        case 4:
          return '#FFFFC8';
        case 5:
          return '#FDC48A';
        case 6:
          return '#C8FFC8';
        case 7:
          return '#969600';
        case 8:
          return '#64C864';
        case 9:
          return '#FFC8FF';
        case 10:
          return '#C8C8FF';
        case 11:
          return '#85B7F2';
        default:
          // return 'white'; // Default color
          return 'green'; // Default color
      }
    }
  }
  GetCalloffId(reference: string) {
    this._EditSiteAppServiceProxy
      .GetCalloffId(reference)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          this.CalloffIdDataSource = itemsArray.map((item) => item.calloff);
          // console.log(this.CalloffIdDataSource , "this.CalloffIdDataSource ");
        },
      });
  }

  closeEditCalloff() {
    this.isShowEditCalloffpopupVisible = false;
  }
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };
  printPreview() {
    if (!this.isValidNumber(this.calloffId) || !this.isValidNumber(this.callRef)) {
      console.error('Invalid calloffId or callRef');
      return;
    }
    this.printPopupAsPDF(this.calloffId, this.callRef);
  }
  private isValidNumber(value: any): boolean {
    return typeof value === 'number' && !isNaN(value) && value > 0;
  }

  printPopupAsPDF(callOffId: number, callRef: number) {
    debugger;
    this._schedulerQuery
      .exportCallOffToPdf(callOffId)
      .pipe(
        take(1),
        finalize(() => (this._schedulerUtilities.isAppointmentFetched = true)),
      )
      .subscribe({
        next: (base64Pdf) => {
          const byteCharacters = atob(base64Pdf);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const file = new Blob([byteArray], { type: 'application/pdf' });
          const fileURL = URL.createObjectURL(file);
          const newTab = window.open();

          if (newTab) {
            newTab.document.write(`
              <html>
                <head>
                  <title>Call Off Report ${callRef}</title>
                </head>
                <body style="margin:0;">
                  <embed src="${fileURL}" type="application/pdf" width="100%" height="100%"/>
                </body>
              </html>
            `);
            newTab.document.close();
          }
        },
        error: (err) => {
          this._schedulerUtilities.showErrorMessage(`Error generating PDF: ${err.message}`);
        },
      });
  }

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.isAuditLogPopupVisiblepopup = false;
    this.onClose.emit(refreshData);
  }
}
