import { take } from 'rxjs';
import { StatusClasses } from '../../Enums/status-classes';
import { CallOffStatus } from '../../Enums/call-off-status';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { DxDataGridComponent } from 'devextreme-angular';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { json } from 'stream/consumers';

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

  isSaving: boolean = false;
  defaultCompletionDate: Date = new Date();
  isPartComplete: boolean = false;
  completionDate: Date | null = null;
  callOffServices: VCalloffService[] = [];
  private orginalCallOffServices: VCalloffService[] = [];

  saveButtonOptions = {
    text: 'Confirm',
    icon: 'check',
    stylingMode: 'contained',
    type: 'success',
    onClick: () => {
      if (this.completionDate) {
        this.confirm.emit({
          completionDate: new Date(this.completionDate),
          isPartComplete: this.isPartComplete,
          selectedServices: this.callOffServices.filter((service) => service.removed),
        });
      }
      this.cancel.emit();
    },
  };

  canlineButtonOptions = {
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
  ) {}

  onValueChanged($event: any) {
    if (this.isPartComplete) this.loadCallOffServices();
  }

  loadCallOffServices() {
    this._scedulerQuery
      .getVCallOffServices(this.callRef)
      .pipe(take(1))
      .subscribe((services) => {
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
        this._schedulerCommand.showMessageInPopup('Invalid value: Done value cannot be negative', true);
        updatedData.done = existingData.done;
        return;
      }

      if (newDoneValue > qty) {
        this._schedulerCommand.showMessageInPopup('Invalid value: Done value cannot exceed Quantity', true);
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

      e.rowElement.classList.remove(...Object.values(StatusClasses).flatMap((cls) => cls.split(' ')));
      if (e.isSelected) e.rowElement.classList.remove('dx-selection');
      const colorClasses = this._scedulerQuery.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onSelectionChanged(e: any): void {
    // Handle selected rows
    if (e.selectedRowsData.length > 0) {
      e.selectedRowsData.forEach((row: VCalloffService) => {
        const existingRow = this.callOffServices.find((r) => r.id === row.id);
        if (existingRow && existingRow.done === 0) {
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
          existingRow.status = originalRow.status;
          existingRow.done = originalRow.done;
        }
      });
      this.refreshGrid();
    }
  }

  private refreshGrid(): void {
    this.callOffServices = [...this.callOffServices];
  }
}
