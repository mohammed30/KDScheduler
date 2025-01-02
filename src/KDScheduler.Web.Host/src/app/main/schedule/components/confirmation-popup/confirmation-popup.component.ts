import { take } from 'rxjs';
import { StatusClasses } from '../../Enums/status-classes';
import { CallOffStatus } from '../../Enums/call-off-status';
import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { DxDataGridComponent } from 'devextreme-angular';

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
  @Output() confirm = new EventEmitter<{ completionDate: Date; isPartComplete: boolean }>();
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid!: DxDataGridComponent;

  isSaving: boolean = false;
  isPartComplete: boolean = false;
  completionDate: Date | null = null;
  callOffServices: VCalloffService[] = [];
  defaultCompletionDate: Date;
  orginalCallOffServices: VCalloffService[];

  saveButtonOptions = {
    text: 'Confirm',
    icon: 'check',
    stylingMode: 'contained',
    type: 'success',
    onClick: () => {
      this.isVisible = false;
      if (this.completionDate) {
        this.confirm.emit({
          completionDate: new Date(this.completionDate),
          isPartComplete: this.isPartComplete,
        });
      }
    },
  };

  canlineButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => {
      this.isVisible = false;
      this.cancel.emit();
    },
  };

  gridColumns = [
    { dataField: 'plotRef', caption: 'Plot', allowEditing: true },
    { dataField: 'serviceName', caption: 'Service', allowEditing: true },
    { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: true },
    { dataField: 'unitCost', caption: 'Per/m', dataType: 'number', allowEditing: true },
    { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
  ];

  constructor(private _scedulerQuery: schedulerQueryService) {
    this.defaultCompletionDate = new Date();
  }

  onValueChanged($event: any) {
    if (this.isPartComplete) this.loadCallOffServices();
  }

  loadCallOffServices() {
    this._scedulerQuery
      .getVCallOffServices(this.callRef)
      .pipe(take(1))
      .subscribe((services) => {
        this.orginalCallOffServices = services;
        this.callOffServices = services;
      });
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.classList.remove(...Object.values(StatusClasses).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._scedulerQuery.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onSelectionChanged(e: any): void {
    if (e.selectedRowsData.length === 0 && e.currentDeselectedRowKeys.length === 0) {
      return;
    }

    if (e.selectedRowsData.length > 0) {
      for (const row of e.selectedRowsData) {
        const selectedRow = row as VCalloffService;
        const existingRow = this.callOffServices.find((r) => r.id === selectedRow.id);

        if (existingRow) {
          existingRow.status = CallOffStatus.Completed;
          this.callOffServices = [...this.callOffServices];
          this.dataGrid.instance.refresh();
        }
      }
    }

    if (e.currentDeselectedRowKeys.length > 0) {
      for (const row of e.currentDeselectedRowKeys) {
        const unselectedRow = row as VCalloffService;
        const existingRow = this.callOffServices.find((r) => r.id === unselectedRow.id);

        if (existingRow) {
          const oldStatus = this.orginalCallOffServices.find((r) => r.id === unselectedRow.id).status;
          existingRow.status = oldStatus;
          this.callOffServices = [...this.callOffServices];
          this.dataGrid.instance.refresh();
        }
      }
    }
  }
}
