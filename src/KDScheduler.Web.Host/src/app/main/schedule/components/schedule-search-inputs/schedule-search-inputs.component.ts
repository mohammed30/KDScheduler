import { Component, EventEmitter, Input, OnChanges, Output, ViewChild } from '@angular/core';
import { NotifyService } from 'abp-ng2-module';
import { AccordionDataUpdate, Task } from '../../models/tasks-model';
import { customerListModel } from '../../models/applicator-model';
import { DxAutocompleteComponent } from 'devextreme-angular';
import { DeletedCalloffsComponent } from '../deleted-calloffs/deleted-calloffs.component';

@Component({
  selector: 'app-schedule-search-inputs',
  templateUrl: './schedule-search-inputs.component.html',
  styleUrls: ['./schedule-search-inputs.component.css'],
})
export class ScheduleSearchInputsComponent implements OnChanges {
  @Input() endDate!: Date;
  @Input() startDate!: Date;
  @Input() taskIndex!: number;
  @Input() isFullScreenMode = false;
  @Input() outStandingTasks: Task[] = [];
  @Input() cancellationTasks: Task[] = [];
  @Input() customerList: customerListModel[] = [];

  @Output() isFullScreen = new EventEmitter();
  @Output() onRefreshEvent = new EventEmitter();
  @Output() onReinstateEvent = new EventEmitter();
  @Output() onCallOffSearch = new EventEmitter<number>();
  @Output() updateAccordionData = new EventEmitter<AccordionDataUpdate>();

  searchCallOffs: string;
  searchCustomers: string;
  getDeletedCallOffs = false;
  isCustomerDialogVisible = false;
  isDeletedCalloffsVisible = false;
  filteredOutstandingTasks: Task[] = [];
  filteredCancellationTasks: Task[] = [];
  filteredCustomerList: customerListModel[];
  selectedCustomer: customerListModel = new customerListModel();
  @ViewChild('customerAutocomplete', { static: true }) customerAutocomplete!: DxAutocompleteComponent;

  constructor(private notify: NotifyService) {
    this.filteredCustomerList = [...this.customerList];
    this.filteredOutstandingTasks = [...this.outStandingTasks];
    this.filteredCancellationTasks = [...this.cancellationTasks];
  }

  ngOnChanges(changes: any) {
    if (changes.taskIndex && !changes.taskIndex.isFirstChange()) {
      const index = changes.taskIndex.currentValue;
      this.filteredOutstandingTasks.splice(index, 1);
    }
  }

  onSearchCallRef(event: any): void {
    const searchValue = event.value.trim();
    if (searchValue && !isNaN(+searchValue)) {
      this.onCallOffSearch.emit(searchValue);
    } else {
      this.notify.error('Please enter a valid call reference.');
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

  openDeletedPopup(refreshParentComponent: boolean): void {
    if (refreshParentComponent) this.onReinstateEvent.emit();
    this.getDeletedCallOffs = true;
    this.isDeletedCalloffsVisible = true;
  }

  openInOfficePopup(): void {
    this.getDeletedCallOffs = false;
    this.isDeletedCalloffsVisible = true;
  }

  closePopup(): void {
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
}
