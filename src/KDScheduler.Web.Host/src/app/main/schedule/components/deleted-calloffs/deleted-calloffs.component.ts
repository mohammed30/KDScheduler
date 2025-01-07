import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map } from 'rxjs';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import 'jspdf-autotable';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import DataSource from 'devextreme/data/data_source';
import { SnagPramaters } from '../../models/snag-Pramaters';
import { EditSiteAppServiceProxy } from '@app/main/editSite/editSite.service';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  @Output() closePopup = new EventEmitter();
  @Input() getDeletedCallOffs: boolean = false;
  @Input() Snags: SnagPramaters| null ;
  collapsed = false;
  pageSize: number = 10;
  showAuditLogPopup = false;
  calloffsDataSource: DataSource;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  constructor(private callOffService: schedulerQueryService, private EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {}

  ngOnInit() {
    this.calloffsDataSource = new DataSource({
      paginate: true,
      key: 'callref',
      pageSize: this.pageSize,
      load: (loadOptions) => this.fetchData(loadOptions),
    });
  }
  getTitle(): string {
    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return 'Snag Deleted';
      }
      if (this.Snags.editSnags) {
        return 'Snag Edit';
      }
      if (this.Snags.showSnags) {
        return 'Show Snag';
      }
    }
  
    return this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs';
  }
  getTemplate(): string {
    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return 'Snag Deleted';
      }
      if (this.Snags.editSnags) {
        return "snagEditTemplate";
      }
      if (this.Snags.showSnags) {
        return 'Show Snag';
      }
    }
  
    return "deletedTemplate";
  }
  fetchData(loadOptions: any) {
    const pageSize = loadOptions.take || this.pageSize;
    const sort = loadOptions.sort ? JSON.stringify(loadOptions.sort) : null;
    const filter = loadOptions.filter ? JSON.stringify(loadOptions.filter) : null;
    const pageIndex = loadOptions.skip ? Math.floor(loadOptions.skip / loadOptions.take) + 1 : 1;

    return this.Snags?  this.EditSiteAppServiceProxy.GetCallOffDelete : this.callOffService
      .getDeletedCalloffs(this.getDeletedCallOffs, pageIndex, pageSize, sort, filter)
      .pipe(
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

  openAuditLogPopup(callRef: number): void {
    this.selectedCallRef = callRef;
    this.showAuditLogPopup = true;
  }

  closeAuditLogPopup(): void {
    this.showAuditLogPopup = false;
    this.selectedCallRef = null;
  }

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
    const worksheet = workbook.addWorksheet(this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs');

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        const fileName = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} - ${DateTime.now().toISODate()}.xlsx`;
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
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
        newTab.document.title = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} (Selected).pdf`;
      }
    });
  }
}
