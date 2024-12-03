import { Component, Input, OnChanges, SimpleChanges, ViewChild } from '@angular/core';
import { schedulerQueryService } from '../services/scheduler-query.service';
import { DateTime } from 'luxon';
import { take } from 'rxjs';
import { CustomerDataModel } from './customer-data-model';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver';
import { ExportingEvent } from 'devextreme/ui/data_grid';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { jsPDF } from 'jspdf';

@Component({
  selector: 'app-customer-summary',
  templateUrl: './CustomerSummaryPopup.component.html',
  styleUrls: ['./CustomerSummaryPopup.component.css'],
})
export class CustomerSummaryComponent implements OnChanges {
  @Input() customerId!: number;
  @Input() customerName!: string;
  @Input() startDate!: Date;
  @Input() endDate!: Date;
  @Input() isVisible = true;

  selectedCustomer: { text: string; id: number } | null = null;
  customerData: CustomerDataModel[] = [];
  isLoading = false;
  popupWidth = '80%';
  popupHeight = 'auto';
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  pdfExportOptions = {
    icon: 'exportpdf',
    hint: 'Export to PDF',
    onClick: () => this.exportToPDF(),
  };
  excelExportOptions = {
    icon: 'exportxlsx',
    hint: 'Export to Excel',
    onClick: () => this.exportToExcel(),
  };

  get totalPrice(): number {
    return this.customerData.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  }
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

  constructor(private schedulerQueryService: schedulerQueryService) {
    this.fetchCustomerData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['customerId'] || changes['startDate'] || changes['endDate']) {
      this.fetchCustomerData();
      this.updateSelectedCustomer();
    }
  }

  fetchCustomerData(): void {
    if (!this.customerId || !this.startDate || !this.endDate) return;

    this.isLoading = true;
    this.isVisible = true;
    const startDateISO = DateTime.fromJSDate(this.startDate).toFormat(this.DATE_FORMAT);
    const endDateISO = DateTime.fromJSDate(this.endDate).toFormat(this.DATE_FORMAT);

    this.schedulerQueryService
      .fetchCustomerData(this.customerId, startDateISO, endDateISO)
      .pipe(take(1))
      .subscribe({
        next: (data) => {
          this.customerData = data;
          this.updateSelectedCustomer();
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error fetching customer data:', error);
          this.isLoading = false;
        },
      });
  }

  updateSelectedCustomer(): void {
    this.selectedCustomer = {
      id: this.customerId,
      text: this.customerName || '',
    };
  }

  calculateSelectedRow(options: Parameters<DxDataGridTypes.Summary['calculateCustomSummary']>[0]) {
    if (options.name === 'completedTotal') {
      if (options.summaryProcess === 'start') {
        options.totalValue = 0;
      }
      if (options.summaryProcess === 'calculate') {
        if (options.value.status === 'Completed') {
          options.totalValue += options.value.totalPrice || 0;
        }
      }
    }
  }

  onRowPrepared(e: any) {
    if (e.rowType === 'data') {
      switch (e.data.status) {
        case 'Completed':
          e.rowElement.style.backgroundColor = 'lightblue';
          break;
        case 'Part Complete':
          e.rowElement.style.backgroundColor = 'pink';
          break;
        default:
          e.rowElement.style.backgroundColor = '';
      }
    }
  }

  onExportingExcel(e: any): void {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet('Main sheet');

    exportDataGrid({
      component: e.component,
      worksheet: worksheet,
      customizeCell: (options) => {
        options.excelCell.font = { name: 'Arial', size: 12 };
        options.excelCell.alignment = { horizontal: 'left' };
      },
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'CustomerData.xlsx');
      });
    });

    e.cancel = true;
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
    const worksheet = workbook.addWorksheet('Main sheet');

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet: worksheet,
      customizeCell: (options) => {
        options.excelCell.font = { name: 'Arial', size: 12 };
        options.excelCell.alignment = { horizontal: 'left' };
      },
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), `${this.customerName}.xlsx`);
      });
    });
  }

  onClose(): void {
    this.isVisible = false;
  }
}
