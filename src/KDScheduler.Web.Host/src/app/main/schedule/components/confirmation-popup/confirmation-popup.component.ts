import { take } from 'rxjs';
import { StatusClassesWithGradient } from '../../Enums/status-classes';
import { CallOffStatus } from '../../Enums/call-off-status';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { jsPDF } from 'jspdf';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import { DateTime } from 'luxon';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-confirmation-popup',
  templateUrl: './confirmation-popup.component.html',
  styleUrls: ['./confirmation-popup.component.css'],
})
export class ConfirmationPopupComponent {
  @Input() callRef: number;
  @Input() isVisible: boolean = false;
  @Input() showPartComplete: boolean = false;

  @Output() cancel = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<{
    completionDate: Date;
    isPartComplete: boolean;
    selectedServices: VCalloffService[];
  }>();

  isConfirming: boolean = true;
  isPartComplete: boolean = false;
  completionDate: Date = new Date();
  callOffServices: VCalloffService[] = [];
  private orginalCallOffServices: VCalloffService[] = [];
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  saveButtonOptions = {
    text: 'Confirm',
    icon: 'check',
    type: 'success',
    stylingMode: 'contained',
    onClick: () => this.onSave(),
  };

  cancellationButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => {
      this.cancel.emit();
    },
  };

  gridColumns = [
    { dataField: 'plotRef', caption: 'Plot', allowEditing: false },
    { dataField: 'serviceName', caption: 'Service', allowEditing: false },
    { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: false },
    { dataField: 'done', caption: 'Done', dataType: 'number', allowEditing: true },
    { dataField: 'unitCost', caption: 'Per/m', dataType: 'number', allowEditing: false },
    { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
  ];

  constructor(
    private _scedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {}

  onValueChanged() {
    if (this.isPartComplete) this.loadCallOffServices();
    else this.isConfirming = true;
  }

  loadCallOffServices() {
    this._scedulerQuery
      .getVCallOffServices(this.callRef)
      .pipe(take(1))
      .subscribe((services) => {
        this.isConfirming = false;
        this.callOffServices = services.map((service) => ({ ...service, done: 0 }));
        this.orginalCallOffServices = JSON.parse(JSON.stringify(this.callOffServices));
      });
  }

  onRowUpdating(e: any): void {
    const updatedData = e.newData as VCalloffService;
    const existingData = e.oldData as VCalloffService;

    if ('done' in updatedData) {
      const newDoneValue = updatedData.done;
      const qty = existingData.qty;

      if (newDoneValue < 0) {
        this._schedulerCommand.ShowMessage('Invalid value: Done value cannot be negative', MessagesTypes.error);
        updatedData.done = existingData.done;
        return;
      }

      if (newDoneValue > qty) {
        this._schedulerCommand.ShowMessage('Invalid value: Done value cannot exceed Quantity', MessagesTypes.error);
        updatedData.done = existingData.done;
        return;
      }

      if (newDoneValue === qty) {
        existingData.status = CallOffStatus.Completed;
      } else if (newDoneValue < qty) {
        existingData.status = CallOffStatus.PartComplete;
      }

      const rowIndex = this.callOffServices.findIndex((row) => row.id === existingData.id);
      if (rowIndex !== -1) {
        this.callOffServices[rowIndex] = { ...existingData, ...updatedData };
      }

      this.refreshGrid();
    }
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
      if (e.isSelected) e.rowElement.classList.remove('dx-selection');
      const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onSelectionChanged(e: any): void {
    // Handle selected rows
    if (e.selectedRowsData.length > 0) {
      e.selectedRowsData.forEach((row: VCalloffService) => {
        const existingRow = this.callOffServices.find((r) => r.id === row.id);
        if (existingRow && existingRow.done === 0) {
          this.isConfirming = true;
          existingRow.removed = true;
          existingRow.done = existingRow.qty;
          existingRow.status = CallOffStatus.Completed;
        }
      });
      this.refreshGrid();
    }

    // Handle deselected rows
    if (e.currentDeselectedRowKeys.length > 0) {
      e.currentDeselectedRowKeys.forEach((rowKey: any) => {
        const existingRow = this.callOffServices.find((r) => r.id === rowKey.id);
        const originalRow = this.orginalCallOffServices.find((r) => r.id === rowKey.id);
        if (existingRow && originalRow) {
          existingRow.removed = false;
          existingRow.done = originalRow.done;
          existingRow.status = originalRow.status;
        }
      });
      this.refreshGrid();
      const removedRows = this.callOffServices.filter((r) => r.removed);
      if (removedRows.length === 0 && this.isPartComplete) this.isConfirming = false;
    }
  }

  private refreshGrid(): void {
    this.callOffServices = [...this.callOffServices];
  }

  private onSave(): void {
    const removedRows = this.callOffServices.filter((r) => r.removed);
    if (removedRows.length === 0 && this.isPartComplete) {
      this._schedulerCommand.ShowMessage('Please select at least one Service is Completed', MessagesTypes.error);
      return;
    }

    if (removedRows.length === this.callOffServices.length)
      this.callOffServices.forEach((service) => {
        service.removed = false;
      });

    if (!this.completionDate) {
      this._schedulerCommand.ShowMessage('Please select a Completion Date', MessagesTypes.error);
      return;
    }

    if (this.completionDate) {
      this.confirm.emit({
        isPartComplete: this.isPartComplete,
        completionDate: new Date(this.completionDate),
        selectedServices: this.callOffServices.filter((service) => service.removed),
      });
    }
    this.cancel.emit();
  }

  onExporting(event: DxDataGridTypes.ExportingEvent): void {
    event.cancel = true;
    if (event.format === 'xlsx') this.exportToExcel();
    else if (event.format === 'pdf') this.exportToPdfInNewTab();
  }

  private exportToExcel(): void {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(`Plot Services For CallRef -  ${this.callRef}`);

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        const fileName = `Plot Services For CallRef -  ${this.callRef} - ${DateTime.now().toISODate()}.xlsx`;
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
    });
  }
}
