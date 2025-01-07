import { Component, EventEmitter, Input, OnInit, output, Output } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';
import { appointmentUpdateModel } from '../../models/calloff-model';
import { StatusClasses } from '../../Enums/status-classes';

@Component({
  selector: 'app-edit-call-off',
  templateUrl: './edit-call-off.component.html',
  styleUrls: ['./edit-call-off.component.css'],
})
export class EditCallOffComponent implements OnInit {
  @Input() isPopupVisible: boolean;
  @Output() onClose = new EventEmitter();
  @Input() callOffData: appointmentUpdateModel;

  callOffServices: VCalloffService[] = [];
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => {
      this.isPopupVisible = false;
      this.onClose.emit();
    },
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.saveCallOff();
    },
  };

  // Data grid columns
  gridColumns = [
    { dataField: 'plotRef', caption: 'Plot', allowEditing: true },
    { dataField: 'serviceName', caption: 'Service', allowEditing: true },
    { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: true },
    { dataField: 'unitCost', caption: 'Per/m', dataType: 'number', allowEditing: true },
    { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
  ];

  private _totalPrice: number = 0;

  get totalPrice(): number {
    return this._totalPrice;
  }

  set totalPrice(value: number) {
    this._totalPrice = value;
  }

  constructor(private _scedulerQuery: schedulerQueryService) {}

  ngOnInit(): void {
    this.loadCallOffServices();
  }

  loadCallOffServices() {
    this._scedulerQuery
      .getVCallOffServices(this.callOffData.callRef)
      .pipe(take(1))
      .subscribe((services) => {
        this.callOffServices = services;
        this.callOffServices.forEach((service) => {
          service.removed = false;
        });
        this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
      });
  }

  updateTotal() {
    return this.totalPrice + this.callOffData.otherPrice;
  }

  saveCallOff() {
    console.log('Saving call-off data:', this.callOffData);
    console.log('Call-off services:', this.callOffServices);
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
          const previousRemovedStatus = existingRow.removed;
          existingRow.removed = true;

          if (previousRemovedStatus !== existingRow.removed) {
            this.totalPrice -= selectedRow.price;
          }

          this.callOffServices = this.callOffServices.map((r) => (r.id === selectedRow.id ? { ...existingRow } : r));
        }
      }
    }

    if (e.currentDeselectedRowKeys.length > 0) {
      for (const row of e.currentDeselectedRowKeys) {
        const unselectedRow = row as VCalloffService;
        const existingRow = this.callOffServices.find((r) => r.id === unselectedRow.id);

        if (existingRow) {
          const previousRemovedStatus = existingRow.removed;
          existingRow.removed = false;

          if (previousRemovedStatus !== existingRow.removed) {
            this.totalPrice += unselectedRow.price;
          }

          this.callOffServices = this.callOffServices.map((r) => (r.id === unselectedRow.id ? { ...existingRow } : r));
        }
      }
    }
  }
}
