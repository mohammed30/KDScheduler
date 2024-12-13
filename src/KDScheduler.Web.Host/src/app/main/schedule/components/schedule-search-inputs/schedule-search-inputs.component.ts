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
  @Output() onRefreshEvent = new EventEmitter();
  @Output() isFullScreen = new EventEmitter();
  @Output() updateAccordionData = new EventEmitter<AccordionDataUpdate>();

  filteredOutstandingTasks: Task[] = [];
  filteredCancellationTasks: Task[] = [];
  searchCustomers: string;
  searchCallOffs: string;
  getDeletedCallOffs = false;
  isCustomerDialogVisible = false;
  isDeletedCalloffsVisible = false;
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
      console.log(`Received taskIndex: ${index}`);
      this.filteredOutstandingTasks.splice(index, 1);
    }
  }

  filterCallOffs() {
    const searchTerm = this.searchCallOffs.toLowerCase();

    this.filteredOutstandingTasks = this.outStandingTasks.filter((task) =>
      task.text.toLowerCase().includes(searchTerm),
    );

    this.filteredCancellationTasks = this.cancellationTasks.filter((task) =>
      task.text.toLowerCase().includes(searchTerm),
    );

    if (this.filteredOutstandingTasks.length === 0 && this.filteredCancellationTasks.length === 0) {
      this.notify.warn('No tasks found for the given search term.');
      return;
    }

    this.updateAccordionData.emit({
      filterOutStandingTasks: this.filteredOutstandingTasks,
      filterCancellationTasks: this.filteredCancellationTasks,
    });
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
    this.filteredCustomerList = this.customerList;
    autocomplete.instance.open();
  }

  openDeletedPopup(): void {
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
}
