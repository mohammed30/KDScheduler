import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { DateTime } from 'luxon';
import { take } from 'rxjs';
import { CustomerDataModel } from './customer-data-model';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { jsPDF } from 'jspdf';
import { Component, OnChanges, Input, ViewChild, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { StatusClassesWithGradient } from '../../Enums/status-classes';
import { CallOffStatus } from '../../Enums/call-off-status';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-customer-summary',
  templateUrl: './customer-summary-popup.component.html',
  styleUrls: ['./customer-summary-popup.component.css'],
})
export class CustomerSummaryPopupComponent implements OnChanges {
  @Input() endDate!: Date;
  @Input() startDate!: Date;
  @Input() isVisible = false;
  @Input() customerId!: number;
  @Input() customerName!: string;
  @Output() onClosePopup = new EventEmitter();

  isLoading = false;
  customerData: CustomerDataModel[] = [];
  selectedCustomer: { text: string; id: number } | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  get totalPrice(): number {
    return this.customerData.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  }
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

  constructor(
    private _scedulerQuery: schedulerQueryService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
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

    this._scedulerQuery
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
        if (options.value.Status === CallOffStatus.Completed) {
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
      const { Status, TypeId, index_staff_qty, isGhost } = e.data;

      e.rowElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._schedulerUtilities.getStatusColor(
        Status,
        TypeId,
        index_staff_qty,
        isGhost,
        false,
        true,
      );
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onExporting(event: DxDataGridTypes.ExportingEvent): void {
    event.cancel = true;
    if (event.format === 'xlsx') this.exportToExcel();
    else if (event.format === 'pdf') this.exportToPdfInNewTab();
  }

  private exportToExcel(): void {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(this.customerName);

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        const fileName = `${this.customerName} - ${DateTime.now().toISODate()}.xlsx`;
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
        newTab.document.title = `${this.selectedCustomer?.text || 'Customer Summary'} (Selected).pdf`;
      }
    });
  }

  onClose(): void {
    this.isVisible = false;
    this.customerData = [];
    this.onClosePopup.emit();
  }
}
