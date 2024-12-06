import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { take } from 'rxjs';
import { getDeletedTasksModel } from '../../models/get-deleted-tasks-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  @Input() getDeletedCallOffs: boolean = false;
  @Output() closePopup = new EventEmitter();
  calloffs: getDeletedTasksModel[] = [];
  selectedOrder = 'callref';
  isLoading: boolean = false;
  showAuditLogPopup = false;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  constructor(private callOffService: schedulerQueryService) {}

  ngOnInit() {
    this.loadCalloffs();
  }

  loadCalloffs() {
    this.isLoading = true;
    this.callOffService
      .getDeletedCalloffs(this.getDeletedCallOffs)
      .pipe(take(1))
      .subscribe({
        next: (data) => {
          this.calloffs = data;
        },
        error: (error) => {
          console.error('Error fetching call offs:', error);
        },
      });
  }

  onGridContentReady() {
    if (this.calloffs.length > 0) this.isLoading = false;
  }

  onOrderChange(event: any) {
    this.selectedOrder = event.target.value;
    if (this.selectedOrder === 'callref') {
      this.calloffs.sort((a, b) => a.callref - b.callref);
    }
    if (this.selectedOrder === 'status') {
      this.calloffs.sort((a, b) => a.status.localeCompare(b.status));
    }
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

  exportToPDF(): void {
    const doc = new jsPDF();
    exportDataGridToPdf({
      jsPDFDocument: doc,
      component: this.dataGrid.instance,
    }).then(() => {
      const pdfData = doc.output('blob');
      const pdfURL = URL.createObjectURL(pdfData);
      window.open(pdfURL);
    });
  }

  exportToExcel(): void {
    const workbook = new Workbook();
    const fileName = `${this.getDeletedCallOffs ? 'Deleted Call-Offs' : 'In Office Deleted Call-Offs'}`;
    const worksheet = workbook.addWorksheet(`${fileName}`);

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet: worksheet,
      customizeCell: (options) => {
        options.excelCell.font = { name: 'Arial', size: 12 };
        options.excelCell.alignment = { horizontal: 'left' };
      },
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        saveAs(
          new Blob([buffer], { type: 'application/octet-stream' }),
          `${fileName} - ${DateTime.now().toISODate()}.xlsx`,
        );
      });
    });
  }
}
