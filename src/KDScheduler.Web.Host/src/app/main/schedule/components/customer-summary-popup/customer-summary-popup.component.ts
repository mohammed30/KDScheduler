import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { DateTime } from 'luxon';
import { take } from 'rxjs';
import { CustomerDataModel } from './customer-data-model';
import { DxDataGridComponent } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { jsPDF } from 'jspdf';
import { Component, OnChanges, Input, ViewChild, SimpleChanges } from '@angular/core';

@Component({
  selector: 'app-customer-summary',
  templateUrl: './customer-summary-popup.component.html',
  styleUrls: ['./customer-summary-popup.component.css'],
})
export class CustomerSummaryPopupComponent implements OnChanges {
  @Input() customerId!: number;
  @Input() customerName!: string;
  @Input() startDate!: Date;
  @Input() endDate!: Date;
  @Input() isVisible = true;

  selectedCustomer: { text: string; id: number } | null = null;
  isLoading = false;
  popupWidth = '80%';
  popupHeight = 'auto';
  customerData: CustomerDataModel[] = [];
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

  calculateSelectedRow(options: any): void {
    if (options.name === 'completedTotal') {
      if (options.summaryProcess === 'start') {
        options.totalValue = 0;
      }
      if (options.summaryProcess === 'calculate') {
        if (options.value.status === 'Completed') {
          options.totalValue += options.value.totalPrice;
        }
      }
      if (options.summaryProcess === 'finalize') {
        options.totalValue = parseFloat(options.totalValue.toFixed(2));
      }
    }
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      let tailwindClass = '';
      switch (e.data.status) {
        case 'Completed':
          tailwindClass = 'bg-completed';
          break;
        case 'Part Complete':
          tailwindClass = 'bg-partComplelte';
          break;
        case 'Assigned':
          tailwindClass = 'bg-assigned';
          break;
        default:
          tailwindClass = '';
          break;
      }

      if (tailwindClass) {
        e.rowElement.classList.remove(tailwindClass);
        e.rowElement.classList.add(...tailwindClass.split(' '));
      }
    }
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
    const worksheet = workbook.addWorksheet(`${this.customerName}`);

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
          `${this.customerName} - ${DateTime.now().toISODate()}.xlsx`,
        );
      });
    });
  }

  onClose(): void {
    this.isVisible = false;
  }
}
