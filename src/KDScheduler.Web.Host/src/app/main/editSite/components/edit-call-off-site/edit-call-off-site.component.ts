import { Component, EventEmitter, Input, OnChanges, OnInit, output, Output, SimpleChanges } from '@angular/core';
// import { VCalloffService } from '../../models/vcall-off-service-model';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take, takeLast } from 'rxjs';
import { Appointment, calloffUpdateModel } from '../../models/calloff-model';
// import { StatusClasses } from '../../Enums/status-classes';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
// import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { CalloffDto, ColoursDto } from '@shared/service-proxies/service-proxies';
import { PlotEditCalloffByIdResult, VCalloffService } from '@app/main/schedule/models/vcall-off-service-model';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { UpdateCallOffParameters } from '@app/main/schedule/models/selected-service-dto';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import {  StatusClassesWithGradient } from '@app/main/schedule/Enums/status-classes';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { DateTime } from '@node_modules/@types/luxon';

@Component({
  selector: 'app-edit-call-off-site',
  templateUrl: './edit-call-off-site.component.html',
  styleUrls: ['./edit-call-off-site.component.css'],
})
export class EditCallOffSiteComponent  implements OnInit {
  @Input() isPopupVisible: boolean;
  @Input() isEditCalloff: boolean;
  @Output() onClose = new EventEmitter();
  isShowEditCalloffpopupVisible :boolean = true;
  @Input() callOffData: calloffUpdateModel;
  @Input() plotId :string;

  callOffServices: any;
  updatedService: VCalloffService[] = [];
  isColorPopupVisible: boolean = false;
  reminderDate: Date | null;
  colours: ColoursDto[];
  isSaving = false;

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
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

  gridColumns = [
    { dataField: 'plotRef', caption: 'Plot', allowEditing: false },
    { dataField: 'serviceName', caption: 'Service', allowEditing: false },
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

  constructor(
    private _scedulerQuery: schedulerQueryService,private _schedulerCommand: schedulerCommandService,public _schedulerUtilities: SchedulerUtilitiesService,
  ) {}
  ngOnInit(): void {
    debugger
    this.loadCallOffServices();
  }

  ngOnChanges(): void {
    // this.loadCallOffServices();
    // if (this.callOffData.colors.trim()) this.loadColors();
  }
  updateTotal() {
    return this.totalPrice;
    // return this.totalPrice + this.callOffData.notesprice;
  }
  // private loadColors(): void {
  //   this._scedulerQuery
  //     .getcolores()
  //     .pipe(take(1))
  //     .subscribe({
  //       next: (res) => {
  //         const colorList = this.callOffData.colors
  //           .trim()
  //           .split(',')
  //           .map((color) => color.trim());

  //         this.colours = res.filter((color) => colorList.includes(color.id.toString()));
  //       },
  //       error: (err) => {
  //         console.error('Error loading colors:', err);
  //       },
  //     });
  // }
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
  // loadCallOffServices() {
  //   debugger
  //   this._scedulerQuery
  //     .getVCallOffServices(this.plotId)
  //     .pipe(take(1))
  //     .subscribe((response) => {
  //       const itemsArray  = response;
  //       this.callOffServices = itemsArray.items.map((item) => item.plotService);
  //       console.log(this.callOffServices,'this.callOffServices');
  //       // const itemsArray = response.body.result.items;
  //       // this.callOffServices= itemsArray.items.map((item) => item.plotService);
  //       // this.callOffServices.forEach((plotService) => {
  //       //   plotService.removed = false;
  //       // });
  //       // this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
  //     });
  // }

  // updateTotal() {
  //   return this.totalPrice + this.callOffData.notesprice;
  // }

  saveCallOff() {
    if (this.isSaving) return;

    this.isSaving = true;
    const model = new UpdateCallOffParameters();
    if (this.reminderDate) model.reminderDate = this.reminderDate.toISOString();
    else model.reminderDate = null;
    model.updatedServices = this.updatedService;
    model.removedServices = this.callOffServices.filter((x) => x.removed).map((x) => x.id);
    // model.input = this._schedulerCommand.mapCalloffToAppointment(this.callOffData);

    this._schedulerCommand
      .UpdateCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommand.ShowMessage(
            `Call Off ${this.callOffData.callRef} Updated Successfully`,
            MessagesTypes.success,
          );

          this.isSaving = false;
          this.closePopup(false);
        },
        error: (err) => {
          console.error(err);
          this.isSaving = false;
        },
      });
  }

  // closePopup() {
  //   this.isPopupVisible = false;
  //   // this.onClose.emit(this.callOffData);
  //   this.onClose.emit(this.callOffData);
  // }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    // this.refreshData =false;
    this.onClose.emit(refreshData);
  }
  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onSelectionChanged(e: any): void {
    if (!e.selectedRowsData.length && !e.currentDeselectedRowKeys.length) return;

    e.selectedRowsData.forEach((row: VCalloffService) => {
      this.updateRowSelection(row.id, true, -row.price);
    });

    e.currentDeselectedRowKeys.forEach((row: VCalloffService) => {
      this.updateRowSelection(row.id, false, row.price);
    });

    this.callOffServices = [...this.callOffServices];
  }

  private updateRowSelection(rowId: number, isRemoved: boolean, priceChange: number): void {
    const existingRow = this.callOffServices.find((r) => r.id === rowId);
    if (!existingRow) return;

    if (existingRow.removed !== isRemoved) {
      existingRow.removed = isRemoved;
      this.totalPrice += priceChange;
    }

    this.callOffServices = this.callOffServices.map((r) => (r.id === rowId ? { ...existingRow } : r));
  }

  onRowUpdating(e: any): void {
    const updatedData = e.newData as VCalloffService;
    const existingData = e.oldData as VCalloffService;

    const newQty = updatedData.qty ?? existingData.qty;
    const newUnitCost = updatedData.unitCost ?? existingData.unitCost;

    if (this.validateRowUpdate(newQty, newUnitCost)) {
      const newPrice = (newQty || 0) * (newUnitCost || 0);
      existingData.price = newPrice;

      const existingServiceIndex = this.updatedService.findIndex((x) => x.id === existingData.id);
      if (existingServiceIndex === -1) {
        this.updatedService.push(existingData);
      } else {
        this.updatedService[existingServiceIndex] = existingData;
      }

      this.updateRowData(existingData, updatedData, newPrice);
    }
  }

  private validateRowUpdate(newQty: number, newUnitCost: number): boolean {
    if (newUnitCost < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Unit cost cannot be negative.', MessagesTypes.error);
      return false;
    }

    if (newQty < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Quantity cannot be negative.', MessagesTypes.error);
      return false;
    }

    return true;
  }

  private updateRowData(existingData: VCalloffService, updatedData: VCalloffService, newPrice: number): void {
    const rowIndex = this.callOffServices.findIndex((row) => row.id === existingData.id);
    if (rowIndex !== -1) {
      this.callOffServices[rowIndex] = { ...existingData, ...updatedData, price: newPrice };
    }

    this.callOffServices = [...this.callOffServices];
    this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
  }

  setCallOffColor(selectedColors: string[]): void {
    if (selectedColors && selectedColors.length > 0) {
      const colorString = selectedColors.join(', ');
      // this.callOffData.colors = colorString;
    } else {
      // this.callOffData.colors = '';
    }
  }

  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }
}
