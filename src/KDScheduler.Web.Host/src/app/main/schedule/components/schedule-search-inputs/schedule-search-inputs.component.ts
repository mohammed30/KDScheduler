import { Component, EventEmitter, Input, OnChanges, output, Output, ViewChild } from '@angular/core';
import { NotifyService } from 'abp-ng2-module';
import { AccordionDataUpdate, Task } from '../../models/tasks-model';
import { customerListModel } from '../../models/applicator-model';
import { DxAutocompleteComponent } from 'devextreme-angular';
import { SchedulerUtilitiesService } from '../../services/scheduler-utilities.service';

@Component({
  selector: 'app-schedule-search-inputs',
  templateUrl: './schedule-search-inputs.component.html',
  styleUrls: ['./schedule-search-inputs.component.css'],
})
export class ScheduleSearchInputsComponent implements OnChanges {
  @Input() endDate!: Date;
  @Input() startDate!: Date;
  @Input() taskIndex!: number;
  @Input() outStandingTasks: Task[] = [];
  @Input() cancellationTasks: Task[] = [];
  @Input() customerList: customerListModel[] = [];

  @Output() onRefreshEvent = new EventEmitter();
  @Output() onReinstateEvent = new EventEmitter();
  @Output() onCallOffSearch = new EventEmitter<number>();
  @Output() updateAccordionData = new EventEmitter<AccordionDataUpdate>();

  searchCallOffs: string;
  searchCustomers: string;
  isFullScreenMode = false;
  isDurationChanged = false;
  getDeletedCallOffs = false;
  isCustomerDialogVisible = false;
  isDeletedCalloffsVisible = false;
  filteredOutstandingTasks: Task[] = [];
  filteredCancellationTasks: Task[] = [];
  filteredCustomerList: customerListModel[];
  allowedDurations: number[] = [10, 30, 60, 600];
  selectedCustomer: customerListModel = new customerListModel();
  @ViewChild('customerAutocomplete', { static: true }) customerAutocomplete!: DxAutocompleteComponent;

  constructor(
    private notify: NotifyService,
    public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    this._schedulerUtilities.isFullScreen$.subscribe((isFullScreen) => {
      this.isFullScreenMode = isFullScreen;
    });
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

  toggleFullScreen(): void {
    this._schedulerUtilities.setFullScreen(!this.isFullScreenMode);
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

  updateCellDuration(event: string): void {
    this.isDurationChanged = true;
    this._schedulerUtilities.isAppointmentFeched = false;
    this._schedulerUtilities.setCellDuration(+event);
    this.isDurationChanged = false;
  }

  tooltipFormat = (value: number) => {
    if (value === 600) return 'All Day';
    return `${value} minute${value > 1 ? 's' : ''} per cell`;
  };

  closeCustomerDialog(): void {
    this.searchCustomers = '';
    this.isCustomerDialogVisible = false;
    this.selectedCustomer = new customerListModel();
  }
}
