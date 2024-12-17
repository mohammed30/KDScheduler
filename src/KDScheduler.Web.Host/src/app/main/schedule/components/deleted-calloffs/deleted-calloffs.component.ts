import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map } from 'rxjs';
import { DataSourceforGrid } from '../../models/get-deleted-tasks-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import 'jspdf-autotable';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  @Input() getDeletedCallOffs: boolean = false;
  @Output() closePopup = new EventEmitter();
  calloffsDataSource: DataSourceforGrid;

  pageIndex: number = 1;
  pageSize: number = 10;
  isLoading: boolean = false;
  selectedOrder = 'callref';
  showAuditLogPopup = false;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  constructor(private callOffService: schedulerQueryService) {}

  ngOnInit() {
    this.calloffsDataSource = new DataSourceforGrid();
    this.calloffsDataSource.key = 'callref';
    this.calloffsDataSource.load = (loadOptions: any) => this.fetchData(loadOptions);
  }

  fetchData(loadOptions: any): Promise<any> {
    if (loadOptions.isLoadingAll) {
      return this.callOffService
        .getDeletedCalloffs(this.getDeletedCallOffs, 1, 0)
        .pipe(
          map((response) => ({
            data: response.data,
            totalCount: response.totalCount,
          })),
        )
        .toPromise();
    }

    const pageIndex = Math.floor(loadOptions.skip / this.pageSize) + 1;
    const pageSize = loadOptions.take;

    return this.callOffService
      .getDeletedCalloffs(this.getDeletedCallOffs, pageIndex, pageSize)
      .pipe(
        map((response) => ({
          data: response.data,
          totalCount: response.totalCount,
        })),
      )
      .toPromise();
  }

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
