import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { VCalloffService } from '../../models/vcall-off-service-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { finalize, take } from 'rxjs';
import { Appointment } from '../../models/calloff-model';
import { StatusClassesWithGradient } from '../../Enums/status-classes';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { CalloffDto, ColoursDto as ColorsDto } from '@shared/service-proxies/service-proxies';
import { UpdateCallOffParameters } from '../../models/selected-service-dto';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';
import { SchedulerMapperService } from '../../services/scheduler-mapper.service';
import { CallOffStatus } from '../../Enums/call-off-status';
import { CallOffType } from '../../Enums/call-off-type';
import { confirm } from 'devextreme/ui/dialog';

@Component({
  selector: 'app-edit-call-off',
  templateUrl: './edit-call-off.component.html',
  styleUrls: ['./edit-call-off.component.css'],
})
export class EditCallOffComponent implements OnInit, OnDestroy {
  @Input() isPopupVisible: boolean;
  @Input() callOffData: Appointment;

  @Output() onCallOffSearch = new EventEmitter<number>();
  @Output() onClose = new EventEmitter<{ appointment: Appointment; cancel: boolean }>();

  //--- State Variables ---
  isSaving = false;
  isAllDataLoaded = false;
  isColorPopupVisible = false;
  isAddSnagPopupVisible = false;

  //--- Data Variables ---
  colors: ColorsDto[];
  originalDuration: number;
  reminderDate: Date | null;
  snagCallOffs: CalloffDto[] = [];
  selectedSnags: CalloffDto[] = [];
  availableSnags: CalloffDto[] = [];
  updatedService: VCalloffService[] = [];
  callOffServices: VCalloffService[] = [];

  //--- Readonly Variables ---
  readonly CallOffType = CallOffType;
  readonly CallOffStatus = CallOffStatus;

  //--- Button Options ---
  closeButtonOptions = this.createButtonOptions('Close', 'outlined', 'danger', 'close', () => this.closePopup(true));
  saveButtonOptions = this.createButtonOptions('Save', 'contained', 'success', 'check', () => this.saveCallOff());

  //--- Popup Button Options ---
  closeButtonPopupOptions = this.createButtonOptions('Close', 'outlined', 'danger', 'close', () =>
    this.closePopupFunction(),
  );
  addButtonPopupOptions = this.createButtonOptions('Add', 'contained', 'success', 'check', () =>
    this.addSelectedSnags(),
  );

  //--- Grid Columns ---
  gridColumns = [];
  snagGridColumns = [];

  //--- Total Price ---
  private _totalPrice: number = 0;

  get totalPrice(): number {
    return this._totalPrice;
  }

  set totalPrice(value: number) {
    this._totalPrice = value;
  }

  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerMapper: SchedulerMapperService,
    private _schedulerCommand: schedulerCommandService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {}

  ngOnInit(): void {
    this.isAllDataLoaded = false;
    this.loadSnagCallOffs();
    this.loadCallOffServices();
    this.originalDuration = this.callOffData.duration;
    this.loadColors();
    this.loadAvailableSnags();
    this.gridColumns = [
      { dataField: 'plotRef', caption: 'Plot', allowEditing: false },
      { dataField: 'serviceName', caption: 'Service', allowEditing: false },
      { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: true },
      { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
      { dataField: 'unitCost', caption: 'Per/m', dataType: 'number', allowEditing: true },
    ];
  }

  private loadColors(): void {
    this._schedulerQuery
      .GetColorsCallOffFromPlotServices(this.callOffData.callref)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.colors = res;
        },
        error: (err) => {
          console.error('Error loading colors:', err);
        },
      });
  }

  private loadAvailableSnags(): void {
    this._schedulerQuery
      .getAvailableSnags(this.callOffData.siteId)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.availableSnags = res;
          this.isAllDataLoaded = true;
        },
        error: (err) => {
          console.error('Error loading available snags:', err);
        },
      });
  }

  private loadCallOffServices() {
    this._schedulerQuery
      .getVCallOffServices(this.callOffData.callref)
      .pipe(take(1))
      .subscribe((services) => {
        this.callOffServices = services;
        this.callOffServices.forEach((service) => {
          service.removed = false;
        });
        this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
      });
  }

  private loadSnagCallOffs() {
    this._schedulerQuery
      .getSnagCallOffs(this.callOffData.callref, this.callOffData.typeId)
      .pipe(take(1))
      .subscribe((services) => {
        this.snagCallOffs = services;
        this.snagGridColumns = [
          {
            caption: 'Actions',
            cellTemplate: 'deleteTemplate',
          },
          { dataField: 'callref', caption: 'Call Ref', allowEditing: false },
          { dataField: 'sitetext', caption: 'Site Text', allowEditing: false },
          {
            dataField: 'status',
            caption: 'Status',
            dataType: 'number',
            allowEditing: false,
            calculateCellValue: (rowData: CalloffDto) => {
              return this._schedulerQuery.getStatuses(rowData.status);
            },
          },
          { dataField: 'duration', caption: 'Duration', dataType: 'number', allowEditing: false },
        ];
      });
  }

  private addSelectedSnags() {
    const newSnags = this.selectedSnags.filter(
      (selectedSnag) => !this.snagCallOffs.some((existingSnag) => existingSnag.callref === selectedSnag.callref),
    );

    this.snagCallOffs.push(...newSnags);
    this.selectedSnags = [];
    this.isAddSnagPopupVisible = false;
  }

  updateTotal() {
    return this.totalPrice + this.callOffData.notesprice;
  }

  onRowClick(e: any): void {
    if (e.rowType === 'data') {
      if (e.data.status !== CallOffStatus.PartAssigned) {
        this.onCallOffSearch.emit(e.data.callref);
        this.closePopup(true);
      }
    }
  }

  private saveCallOff() {
    const ownerId = this.callOffData.isGhost ? this.callOffData.ownerId[1] : this.callOffData.ownerId[0];
    if (
      this._schedulerUtilities.checkForOverlap(
        this.callOffData.startDate,
        this.callOffData.endDate,
        ownerId,
        this.callOffData.id,
      )
    ) {
      this._schedulerUtilities.showErrorMessage('This time slot is already occupied. Please choose another slot.');
      this.callOffData.duration = this.originalDuration;
      return;
    }
    if (this.isSaving) return;

    this.isSaving = true;
    const model = new UpdateCallOffParameters();
    if (this.reminderDate) model.reminderDate = this.reminderDate.toISOString();
    else model.reminderDate = null;
    model.updatedServices = this.updatedService;
    model.removedServices = this.callOffServices.filter((x) => x.removed).map((x) => x.id);
    model.input = this._schedulerMapper.mapAppointmentModelToCallOffDtoModel(this.callOffData);
    model.snags = this.snagCallOffs;

    this._schedulerCommand
      .UpdateCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerUtilities.showSuccessMessage(`Call Off ${this.callOffData.callref} Updated Successfully`);
          this.isSaving = false;
          this.closePopup(false);
        },
        error: (err) => {
          console.error(err);
          this.isSaving = false;
        },
      });
  }

  closePopup(cancel: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit({ appointment: this.callOffData, cancel: cancel });
  }

  closePopupFunction(): void {
    this.isAddSnagPopupVisible = false;
    this.selectedSnags = [];
  }

  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeId;

      e.rowElement.style.cursor = status !== CallOffStatus.PartAssigned ? 'pointer' : 'default';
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

  onPopupSelectionChanged(e: any): void {
    if (!e.selectedRowsData.length && !e.currentDeselectedRowKeys.length) return;
    // Remove deselected snags
    e.currentDeselectedRowKeys.forEach((deselectedSnag: any) => {
      this.selectedSnags = this.selectedSnags.filter((snag) => snag.id !== deselectedSnag.id);
    });

    // Add newly selected snags that aren't already in the selection
    e.selectedRowsData.forEach((selectedSnag: any) => {
      const isAlreadySelected = this.selectedSnags.some((snag) => snag.id === selectedSnag.id);
      if (!isAlreadySelected) {
        this.selectedSnags.push(selectedSnag);
      }
    });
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

  setCallOffColor(selectedColors: ColorsDto[]): void {
    if (selectedColors && selectedColors.length > 0) {
      const colorString = selectedColors.map((x) => x.id).join(', ');
      this.callOffData.colors = colorString;
      this.colors = selectedColors;
    } else {
      this.callOffData.colors = '';
      this.colors = [];
    }
  }

  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }

  updateEndTime(): void {
    const durationInMinutes = (this.callOffData.duration / 100) * 10 * 60;
    const workingDayStartHour = 8;
    const workingDayEndHour = 18;
    const startDate = new Date(this.callOffData.startDate);

    const endDate = new Date(startDate);
    endDate.setMinutes(endDate.getMinutes() + durationInMinutes);

    const endOfDay = new Date(startDate);
    endOfDay.setHours(workingDayEndHour, 0, 0, 0);

    if (endDate > endOfDay) {
      const overflowMinutes = (endDate.getTime() - endOfDay.getTime()) / (1000 * 60);
      const nextWorkingDay = new Date(startDate);
      nextWorkingDay.setDate(startDate.getDate() + 1);
      nextWorkingDay.setHours(workingDayStartHour, 0, 0, 0);

      nextWorkingDay.setMinutes(nextWorkingDay.getMinutes() + overflowMinutes);
      this.callOffData.endDate = nextWorkingDay;
    } else {
      this.callOffData.endDate = endDate;
    }
  }

  private createButtonOptions(
    text: string,
    stylingMode: 'outlined' | 'contained',
    type: 'success' | 'danger',
    icon: string,
    onClick: () => void,
  ) {
    return { text, stylingMode, type, icon, onClick };
  }

  removeSnag(event: any, snag: CalloffDto) {
    event.event.stopPropagation();

    const confirmDialog = confirm('Are you sure you want to remove this snag?', 'Remove Snag');

    confirmDialog.then((dialogResult) => {
      if (dialogResult) {
        this.isSaving = true;
        this._schedulerCommand
          .removeSnag(snag.id, this.callOffData.id)
          .pipe(
            take(1),
            finalize(() => (this.isSaving = false)),
          )
          .subscribe({
            next: () => {
              const index = this.snagCallOffs.findIndex((s) => s.id === snag.id);
              if (index !== -1) {
                this.snagCallOffs.splice(index, 1);
                this.snagCallOffs = [...this.snagCallOffs];
                this._schedulerUtilities.showSuccessMessage('Snag removed successfully');
              }
            },
            error: (err) => {
              console.error(err);
            },
          });
      } else {
        this.isSaving = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.isPopupVisible = false;
    this.colors = [];
    this.callOffServices = [];
    this.snagCallOffs = [];
    this.selectedSnags = [];
    this.availableSnags = [];
    this.callOffData = null;
  }
}
