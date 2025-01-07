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

@Component({
  selector: 'app-edit-snag',
  templateUrl: './edit-snag.component.html',
  styleUrls: ['./edit-snag.component.css'],
})
export class EditSnagComponent implements OnInit {
  @Input() isPopupVisible: boolean ;
  isEditSnagPopupVisible: boolean = true;
  @Output() closePopup = new EventEmitter();
  // @Input() getDeletedCallOffs: boolean = false;
 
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
    debugger;
    // this.GetCallOffEdit(this.Snags.siteId);
    // this.GetCallOffDelete("444");
  }
  getTitle(): string {
    // if (this.Snags) {
    //   if (this.Snags.deleteSnags) {
    //     return 'Snag Deleted';
    //   }
    //   if (this.Snags.editSnags) {
    //     return 'Snag Edit';
    //   }
    //   if (this.Snags.showSnags) {
    //     return 'Show Snag';
    //   }
      return 'Show Snag';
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
                console.log(this.CalloffEditDataSource, "this.CalloffEditDataSource");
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

    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return this.EditSiteAppServiceProxy.GetCallOffDelete(this.Snags.siteId).pipe(
          map((response) => ({
            data: response.body.result.items,
            totalCount: response.body.result.items.length,
          })),
        )
        .toPromise();;
      }
      debugger;
      if (this.Snags.editSnags) {
        debugger;
        return this.EditSiteAppServiceProxy.GetCallOffEdit(this.Snags.siteId).pipe(
          map((response) => (
           
             {
            data: response.body.result.items,
            totalCount: response.body.result.items.length,
          })),
        )
        .toPromise();;
      }
      // if (this.Snags.showSnags) {
      //   return this.EditSiteAppServiceProxy.GetSnagShow;
      // }
    }
    return this.EditSiteAppServiceProxy.GetCallOffDelete(this.Snags.siteId).pipe(
        map((response) => ({
          data: response.data,
          totalCount: response.totalCount,
        })),
      )
      .toPromise();
  }
  // return this.ShowSnags? : this.callOffService
  
  contentReady = (e: DxDataGridTypes.ContentReadyEvent) => {
    if (!this.collapsed) {
      this.collapsed = true;
      e.component.expandRow(['EnviroCare']);
    }
  };

  onReinstate(callref: number) {
    console.log('Reinstating call off:', callref);
  }

  // openAuditLogPopup(callRef: number): void {
  //   this.selectedCallRef = callRef;
  //   this.showAuditLogPopup = true;
  // }

  // closeAuditLogPopup(): void {
  //   this.showAuditLogPopup = false;
  //   this.selectedCallRef = null;
  // }

  onClosePopup() {
    this.closePopup.emit();
    this.isPopupVisible = false;
  }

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
