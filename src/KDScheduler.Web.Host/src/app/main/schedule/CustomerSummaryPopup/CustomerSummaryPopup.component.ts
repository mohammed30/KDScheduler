import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { CalloffModel } from '../models/calloff-model';
import { schedulerQueryService } from '../services/scheduler-query.service';
import { DateTime } from 'luxon';
import { take } from 'rxjs';

@Component({
  selector: 'app-customer-summary',
  templateUrl: './CustomerSummaryPopup.component.html',
  styleUrls: ['./CustomerSummaryPopup.component.css'],
})
export class CustomerSummaryComponent implements OnChanges {
  @Input() customerId!: number;
  @Input() startDate!: Date;
  @Input() endDate!: Date;

  isVisible = true; // Controls modal visibility
  selectedCustomer: { text: string; id: number } | null = null; // Add customer details
  customerData: CalloffModel[] = []; // Holds data for dx-data-grid
  isLoading = false; // For showing a loader when data is being fetched
  get totalPrice(): number {
    return this.customerData.reduce((sum, item) => sum + (item.totalPrice || 0), 0);
  }
  readonly DATE_FORMAT = "yyyy-MM-dd'T'HH:mm:ss";

  constructor(private schedulerQueryService: schedulerQueryService) {
    this.fetchCustomerData();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['customerId'] || changes['startDate'] || changes['endDate']) {
      this.fetchCustomerData();
      this.updateSelectedCustomer(); // Update customer information
    }
  }

  fetchCustomerData(): void {
    if (!this.customerId || !this.startDate || !this.endDate) return;

    this.isLoading = true;
    const startDateISO = DateTime.fromJSDate(this.startDate).toFormat(this.DATE_FORMAT);
    const endDateISO = DateTime.fromJSDate(this.endDate).toFormat(this.DATE_FORMAT);

    this.schedulerQueryService
      .fetchCustomerData(this.customerId, startDateISO, endDateISO)
      .pipe(take(1))
      .subscribe({
        next: (data) => {
          this.customerData = data;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error fetching customer data:', error);
          this.isLoading = false;
        },
      });
  }

  // Update selected customer details (mock example)
  updateSelectedCustomer(): void {
    // Replace this with the logic to fetch customer details
    this.selectedCustomer = {
      id: this.customerId,
      text: `Customer ${this.customerId}`,
    };
  }

  onClose(): void {
    this.isVisible = false; // Close the modal
  }
}
