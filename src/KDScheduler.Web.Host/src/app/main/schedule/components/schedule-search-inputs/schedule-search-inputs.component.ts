import { Component, EventEmitter, Input, OnChanges, output, Output, ViewChild, OnInit } from '@angular/core';
import { AccordionDataUpdate, Task } from '../../models/tasks-model';
import { customerListModel } from '../../models/applicator-model';
import { DxAutocompleteComponent } from 'devextreme-angular';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-schedule-search-inputs',
  templateUrl: './schedule-search-inputs.component.html',
  styleUrls: ['./schedule-search-inputs.component.css'],
})
export class ScheduleSearchInputsComponent implements OnInit {
  @Input() endDate!: Date;
  @Input() startDate!: Date;
  @Input() taskIndex!: number;
  @Input() customerList: customerListModel[] = [];

  @Output() onRefreshEvent = new EventEmitter();
  @Output() onShowApplicatorChanges = new EventEmitter();
  @Output() onClickOnCallOff = new EventEmitter<number>();
  @Output() onCallOffSearch = new EventEmitter<number>();
  @Output() updateAccordionData = new EventEmitter<AccordionDataUpdate>();

  searchCallOffs: string;
  searchCustomers: string;
  isFullScreenMode = false;
  getDeletedCallOffs = false;
  isCustomerDialogVisible = false;
  isDeletedCalloffsVisible = false;
  filteredCustomerList: customerListModel[];
  allowedDurations: number[] = [10, 30, 60, 600];
  selectedCustomer: customerListModel = new customerListModel();
  @ViewChild('customerAutocomplete', { static: true }) customerAutocomplete!: DxAutocompleteComponent;

  readonly heightOptions = [
    { value: 35, label: 'Small' },
    { value: 45, label: 'Medium' },
    { value: 50, label: 'Large' },
  ];

  selectedHeight: number = 35;
  private readonly HEIGHT_STORAGE_KEY = 'scheduler-cell-height';

  constructor(public _schedulerUtilities: SchedulerUtilitiesService) {
    this._schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      this.isFullScreenMode = isFullScreen;
    });
    this._schedulerUtilities.cellHeight$.subscribe((height) => {
      this.selectedHeight = height;
    });
  }

  ngOnInit() {
    this.initializeHeight();
  }

  private initializeHeight(): void {
    const storedHeight = sessionStorage.getItem(this.HEIGHT_STORAGE_KEY);
    this.selectedHeight = storedHeight ? parseInt(storedHeight, 10) : 35;
    this._schedulerUtilities.setCellHeight(this.selectedHeight);
  }

  onHeightChange(e: any): void {
    const newHeight: number = e.value;
    sessionStorage.setItem(this.HEIGHT_STORAGE_KEY, newHeight.toString());
    this.selectedHeight = newHeight;
    this._schedulerUtilities.setCellHeight(this.selectedHeight);
  }

  toggleFullScreen(): void {
    this._schedulerUtilities.setFullScreen(!this.isFullScreenMode);
  }

  onSearchCallRef(event: any): void {
    const searchValue = event.value.trim();
    if (searchValue && !isNaN(+searchValue)) {
      this.onCallOffSearch.emit(searchValue);
      this.searchCallOffs = '';
    } else {
      this._schedulerUtilities.showErrorMessage('Please enter a valid call reference.');
      this.searchCallOffs = '';
    }
  }

  onCustomerSelected(event: any) {
    const selectedCustomerText = event.selectedItem?.text;
    if (selectedCustomerText) {
      this.selectedCustomer = this.customerList.find((c) => c.text === selectedCustomerText);
      if (this.selectedCustomer) {
        this.isCustomerDialogVisible = true;
      }
    }
  }

  filterCustomerList() {
    if (!this.searchCustomers) {
      this.filteredCustomerList = this.customerList;
      return;
    }
    const searchValue = this.searchCustomers.toLowerCase();
    this.filteredCustomerList = this.customerList.filter((customer) =>
      customer.text.toLowerCase().includes(searchValue),
    );
  }

  showAllCustomers(autocomplete: DxAutocompleteComponent) {
    autocomplete.instance.open();
    this.filteredCustomerList = this.customerList;
  }

  openDeletedPopup(): void {
    this.getDeletedCallOffs = true;
    this.isDeletedCalloffsVisible = true;
  }

  closePopup(event: boolean): void {
    if (event) this._schedulerUtilities.getTasks();
    this.isDeletedCalloffsVisible = false;
  }

  onRefresh(): void {
    this.onRefreshEvent.emit();
  }

  closeCustomerDialog(): void {
    this.searchCustomers = '';
    this.isCustomerDialogVisible = false;
    this.selectedCustomer = new customerListModel();
  }

  showDeletedApplicators = false;
  onCellClick(event: any) {
    this.onClickOnCallOff.emit(event);
  }

  onShowApplicatorValueChanges(e: any) {
    this._schedulerUtilities.showDeletedApplicators = this.showDeletedApplicators;
    this.onShowApplicatorChanges.emit();
  }
}
