import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map } from 'rxjs';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import 'jspdf-autotable';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import DataSource from 'devextreme/data/data_source';
 
import { EditSiteAppServiceProxy } from '@app/main/editSite/editSite.service';
import { SnagPramaters } from '../../models/snag-Pramaters';
import { get } from 'http';
import { debug } from 'console';
import { CallOffStatus } from '@app/main/schedule/Enums/call-off-status';
import { calloffUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-edit-snag',
  templateUrl: './edit-snag.component.html',
  styleUrls: ['./edit-snag.component.css'],
})
export class EditSnagComponent implements OnInit {
  @Input() isPopupVisible: boolean ;
  @Output() onClose = new EventEmitter<boolean>();
  isEditSnagPopupVisible: boolean = true;
   @Input() callOffData: calloffUpdateModel;

 
  @Input() Snags: SnagPramaters| null ;
  collapsed = false;
  pageSize: number = 10;
  showAuditLogPopup = false;
  calloffsDataSource: DataSource;
  EditDataSource: any;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  CalloffEditDataSource: any;

  constructor(private EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {}

  ngOnInit() {
    // this.calloffsDataSource = new DataSource({
    //   paginate: true,
    //   key: 'callref',
    //   pageSize: this.pageSize,
    //   load: (loadOptions) => this.fetchData(loadOptions),
    // });
    // console.log(this.Snags, "this.Snags");

    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        this.GetCallOffDelete(this.Snags.siteId);
      }
      if (this.Snags.editSnags) {
        this.GetCallOffEdit(this.Snags.siteId);
      }
    }
    // this.GetCallOffEdit(this.Snags.siteId);
    // this.GetCallOffDelete("444");
  }
 
  getTitle(): string {
    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return 'Delete Snag';
      }
      if (this.Snags.editSnags) {
        return 'Edit Snag';
      }
  
      // return 'Edit Snag';
    }
  }
   
  
    // return this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs';
    
  GetCallOffEdit(siteid: string) {
    this.EditSiteAppServiceProxy
        .GetCallOffEdit(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                console.log(itemsArray, "GetCallOffEdit");
                this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
                console.log(this.CalloffEditDataSource, "this.CalloffEditDataSource444");
            },
        });
  }
  GetCallOffDelete(siteid: string) {
    this.EditSiteAppServiceProxy
        .GetCallOffDelete(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                console.log(itemsArray, "GetCallOffDelete");
                this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
                console.log(this.CalloffEditDataSource, "this.CalloffDeleteDataSource");
            },
        });
  }
     
  getTemplate(): string {
    // if (this.Snags) {
    //   if (this.Snags.deleteSnags) {
    //     return 'Snag Deleted';
    //   }
    //   if (this.Snags.editSnags) {
    //     return "snagEditTemplate";
    //   }
    //   if (this.Snags.showSnags) {
    //     return 'Show Snag';
    //   }
    // }
  
    return "snagEditTemplate";
  }
  fetchData(loadOptions: any) {
    const pageSize = loadOptions.take || this.pageSize;
    const sort = loadOptions.sort ? JSON.stringify(loadOptions.sort) : null;
    const filter = loadOptions.filter ? JSON.stringify(loadOptions.filter) : null;
    const pageIndex = loadOptions.skip ? Math.floor(loadOptions.skip / loadOptions.take) + 1 : 1;

    // if (this.Snags) {
    //   if (this.Snags.deleteSnags) {
    //     return this.EditSiteAppServiceProxy.GetCallOffDelete(this.Snags.siteId).pipe(
    //       map((response) => ({
    //         data: response.body.result.items,
    //         totalCount: response.body.result.items.length,
    //       })),
    //     )
    //     .toPromise();;
    //   }
    //   debugger;
    //   if (this.Snags.editSnags) {
    //     debugger;
    //     return this.EditSiteAppServiceProxy.GetCallOffEdit(this.Snags.siteId).pipe(
    //       map((response) => (
           
    //          {
    //         data: response.body.result.items,
    //         totalCount: response.body.result.items.length,
    //       })),
    //     )
    //     .toPromise();;
      // }
    
    // }
    // return this.EditSiteAppServiceProxy.GetCallOffDelete(this.Snags.siteId).pipe(
    //     map((response) => ({
    //       data: response.data,
    //       totalCount: response.totalCount,
    //     })),
    //   )
    //   .toPromise();
  }
  // return this.ShowSnags? : this.callOffService
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  contentReady = (e: DxDataGridTypes.ContentReadyEvent) => {
    if (!this.collapsed) {
      this.collapsed = true;
      e.component.expandRow(['EnviroCare']);
    }
  };

  onReinstate(callref: number) {
    console.log('Reinstating call off:', callref);
  }
  getStatusesDeleted(stause: any): string {
    switch (stause) {
      case 0:
        return 'Deleted'.toUpperCase();
      case 10:
        return 'Completed';
      case 9:
        return 'Part Complete';
      case 6:
        return 'Assigned';
      default:
        return stause.toString();
    }
  }
  getStatuses(stause: any): string {
    switch (stause) {
      case 0:
        return 'Deleted'.toUpperCase();
        case 4:
        return 'Deleted'.toUpperCase();
      case 10:
        return 'Completed';
      case 9:
        return 'Part Complete';
      case 6:
        return 'Assigned';
      default:
        return stause.toString();
    }
  }
  openAuditLogPopup(callRef: number): void {
    this.selectedCallRef = callRef;
    this.showAuditLogPopup = true;
  }
getTypes(type: number): string {
  switch (type) {
    case 0:
      return 'Call Off';
    case 1:
      return 'Snag';
    case 2:
      return 'Site Visit';
    case 3:
      return 'Extra';
    case 4:
      return 'Snag + Extra';
    case 5:
      return 'Meeting';
    case 6:
      return 'In Office';
    case 7:
      return 'Sick & Holiday';
    case 9:
      return 'Snag Call Off';
    case 10:
      return 'UnAvailable';
    default:
      return type.toString();
  }}
  getCallOfStatuse(status: number): string {
    switch (status) {
      case CallOffStatus.UnAssigned:
        return 'UnAssigned';
      case CallOffStatus.Assigned:
        return 'Assigned';
      case CallOffStatus.Complete:
        return 'Complete';
      case CallOffStatus.PartAssigned:
        return 'Part Assigned';
      case CallOffStatus.Completed:
        return 'Completed';
      case CallOffStatus.PartComplete:
        return 'Part Complete';
      case CallOffStatus.Confirmed:
        return 'Confirmed';

      default:
        return status.toString();
    }
  }
  // openAuditLogPopup(callRef: number): void {
  //   this.selectedCallRef = callRef;
  //   this.showAuditLogPopup = true;
  // }

  // closeAuditLogPopup(): void {
  //   this.showAuditLogPopup = false;
  //   this.selectedCallRef = null;
  // }
   
 
  onExporting(event: DxDataGridTypes.ExportingEvent): void {
    event.cancel = true;
    if (event.format === 'xlsx') this.exportToExcel();
    else if (event.format === 'pdf') this.exportToPdfInNewTab();
  }

  private exportToExcel(): void {
    const workbook = new Workbook();
    // const worksheet = workbook.addWorksheet(this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs');

    exportDataGrid({
      component: this.dataGrid.instance,
      // worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        // const fileName = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} - ${DateTime.now().toISODate()}.xlsx`;
        // saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
      });
    });
  }

  private exportToPdfInNewTab(): void {
    const doc = new jsPDF({ orientation: 'landscape' });

    exportDataGridToPdf({
      indent: 5,
      jsPDFDocument: doc,
      component: this.dataGrid.instance,
    }).then(() => {
      const pdfData = doc.output('blob');
      const pdfURL = URL.createObjectURL(pdfData);
      const newTab = window.open(pdfURL, '_blank');
      if (newTab) {
        // newTab.document.title = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} (Selected).pdf`;
      }
    });
  }
}
