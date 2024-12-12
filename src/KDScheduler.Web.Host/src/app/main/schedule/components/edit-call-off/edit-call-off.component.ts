import { Component, EventEmitter, Input, OnInit, output, Output } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';
import { appointmentUpdateModel } from '../../models/calloff-model';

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

  constructor(private schedulerQueryService: schedulerQueryService) {}

  ngOnInit(): void {
    this.loadCallOffServices();
  }

  loadCallOffServices() {
    this.schedulerQueryService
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

      e.rowElement.classList.remove(
        'bg-completed',
        'bg-partComplelte',
        'bg-assigned',
        'bg-purple-500',
        'bg-meeting',
        'text-white',
        'text-black',
      );

      switch (status) {
        case 5:
          e.rowElement.classList.add('bg-purple-200', 'text-white');
          break;
        case 6:
          e.rowElement.classList.add('bg-meeting', 'text-black');
          break;
        case 10:
          e.rowElement.classList.add('bg-completed', 'text-black');
          break;
        case 9:
          e.rowElement.classList.add('bg-partComplelte', 'text-black');
          break;
        default:
          console.log('Default status:', e.data);
          e.rowElement.classList.add('bg-purple-500', 'text-white');
          break;
      }
    }
  }

  onSelectionChanged(e: any): void {
    if (e.selectedRowsData.length === 0) {
      return;
    }

    const selectedRow = e.selectedRowsData[0] as VCalloffService;
    const existingRow = this.callOffServices.find((row) => row.id === selectedRow.id);

    if (existingRow) {
      const previousRemovedStatus = existingRow.removed;
      existingRow.removed = !previousRemovedStatus;

      if (previousRemovedStatus !== existingRow.removed) {
        this.updateTotalPrice(existingRow);
      }

      // Update state immutably to avoid unnecessary re-renders
      this.callOffServices = this.callOffServices.map((row) =>
        row.id === selectedRow.id ? { ...row, removed: existingRow.removed } : row,
      );
    }
  }

  testOnchange(e: any): void {
    console.log('testOnchange:', e);
  }

  updateTotalPrice(selectedRow: VCalloffService): void {
    if (selectedRow.removed) {
      this.totalPrice -= selectedRow.price;
    } else {
      this.totalPrice += selectedRow.price;
    }
  }
}
