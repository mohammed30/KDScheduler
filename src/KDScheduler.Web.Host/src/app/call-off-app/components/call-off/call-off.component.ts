import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-call-off',
  templateUrl: './call-off.component.html',
  styleUrls: ['./call-off.component.scss']
})
export class CallOffComponent implements OnInit, OnDestroy {
  callOffId: string;
  loading = true;
  error: string = null;
  callOff: any = null;
  job: any = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private callOffService: CallOffService
  ) {
    const navigation = this.router.getCurrentNavigation();
    debugger;
    if (navigation?.extras?.state?.['job']) {
      this.job = navigation.extras.state['job'];
      console.log('Job received from navigation:', this.job);
    }
  }

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    
    if (this.job) {
      this.processJobData();
    } else if (this.callOffId) {
      this.loadCallOff();
    } else {
      this.error = 'Call-off ID not found';
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  processJobData(): void {
    try {
      this.callOff = {
        id: this.job.callref || this.job.plotService_id,
        location: {
          name: this.job.site_name || 'Unknown Location',
          address: this.job.site_address || 'Address not available'
        },
        status: this.job.status || 'Pending',
        amount: this.job.amount || 0,
        plots: this.job.plots || []
      };
      
      this.loading = false;
      console.log('Processed call-off data:', this.callOff);
    } catch (err) {
      console.error('Error processing job data:', err);
      this.error = 'Failed to process job data';
      this.loading = false;
    }
  }

  loadCallOff(): void {
    this.loading = true;
    this.error = null;
    
    setTimeout(() => {
      this.error = 'Call-off data not available. Please go back and try again.';
      this.loading = false;
    }, 1000);
    
    // this.callOffService.getCallOffById(this.callOffId)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: (callOff) => {
    //       this.callOff = callOff;
    //       this.loading = false;
    //     },
    //     error: (err) => {
    //       this.error = 'Failed to load call-off data. Please try again later.';
    //       console.error('Error loading call-off:', err);
    //       this.loading = false;
    //     }
    //   });
  }

  refreshData(): void {
    if (this.job) {
      this.processJobData();
    } else {
      this.loadCallOff();
    }
  }

  /**
   * Returns an array of property names from the job object that should be displayed
   * Filters out null/undefined values and known properties already shown elsewhere
   */
  getDisplayableJobProperties(): string[] {
    if (!this.job) {
      return [];
    }

    // Return all object keys that have values and aren't specifically excluded
    return Object.keys(this.job).filter(key => 
      this.job[key] !== null && 
      this.job[key] !== undefined &&
      typeof this.job[key] !== 'object' // Skip nested objects
    );
  }

  /**
   * Formats a property name for display (converts camelCase to Title Case with spaces)
   */
  formatPropertyName(propertyName: string): string {
    // Convert camelCase to space-separated words and capitalize first letter
    return propertyName
      .replace(/([A-Z])/g, ' $1') // Insert space before capital letters
      .replace(/^./, str => str.toUpperCase()) // Capitalize first letter
      .trim();
  }

  /**
   * Formats property values for display based on their type
   */
  formatPropertyValue(propertyName: string, value: any): string {
    if (value === null || value === undefined) {
      return 'N/A';
    }

    // Handle dates
    if (propertyName.toLowerCase().includes('date') && !isNaN(Date.parse(value))) {
      return new Date(value).toLocaleString();
    }

    // Handle booleans
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }

    // Handle numbers that might be currency
    if (typeof value === 'number' && 
        (propertyName.toLowerCase().includes('amount') || 
         propertyName.toLowerCase().includes('price') || 
         propertyName.toLowerCase().includes('cost'))) {
      return `£${value.toFixed(2)}`;
    }

    // Default: return as string
    return String(value);
  }

  startVisit(): void {
    // Implement start visit functionality
    console.log('Starting visit for call-off:', this.callOffId);
  }

  completeVisit(): void {
    // Implement complete visit functionality
    console.log('Completing visit for call-off:', this.callOffId);
  }

  abortVisit(): void {
    // Implement abort visit functionality
    console.log('Aborting visit for call-off:', this.callOffId);
  }
} 