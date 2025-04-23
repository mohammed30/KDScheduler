import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';
import { 
  Customer, 
  Job, 
  Plot, 
  VisitDetails 
} from '../../models/call-off.models';
import { MatDialog } from '@angular/material/dialog';
import { AbortVisitDialogComponent } from '../abort-visit-dialog/abort-visit-dialog.component';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss']
})
export class OverviewComponent implements OnInit, OnDestroy {
  customerId: string;
  customer: Customer;
  plots: Plot[] = [];
  jobs: Job[] = [];
  currentVisit: VisitDetails;
  jobCounts: { [key: string]: number } = {};
  loading = true;
  error: string = null;
  
  private destroyed$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.customerId = this.route.snapshot.paramMap.get('id');
    if (!this.customerId) {
      this.error = 'Customer ID is required';
      this.loading = false;
      return;
    }

    this.loadCustomerData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  loadCustomerData(): void {
    this.loading = true;
    this.error = null;

    // Get customer info
    this.callOffService.getCustomerInfo(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (customer) => {
          this.customer = customer;
          // Load additional data
          this.loadCurrentVisit();
          this.loadPlots();
          this.loadJobs();
          this.loadJobCounts();
        },
        error: (error) => {
          this.error = 'Failed to load customer information';
          this.loading = false;
          console.error(error);
        }
      });
  }

  loadCurrentVisit(): void {
    this.callOffService.getCurrentVisit(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (visit) => {
          this.currentVisit = visit;
        },
        error: (error) => {
          console.error('Failed to load current visit', error);
          // Don't set main error, as this is a secondary data load
        }
      });
  }

  loadPlots(): void {
    this.callOffService.getPlots(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (plots) => {
          this.plots = plots;
        },
        error: (error) => {
          console.error('Failed to load plots', error);
          // Don't set main error, as this is a secondary data load
        }
      });
  }

  loadJobs(): void {
    this.callOffService.getJobs(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (jobs) => {
          this.jobs = jobs;
          this.loading = false;
        },
        error: (error) => {
          console.error('Failed to load jobs', error);
          this.loading = false;
        }
      });
  }

  loadJobCounts(): void {
    this.callOffService.getJobCounts(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (counts) => {
          this.jobCounts = counts;
        },
        error: (error) => {
          console.error('Failed to load job counts', error);
        }
      });
  }

  startVisit(): void {
    this.callOffService.startVisit(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (visit) => {
          this.currentVisit = visit;
        },
        error: (error) => {
          console.error('Failed to start visit', error);
        }
      });
  }

  completeVisit(): void {
    if (!this.currentVisit) {
      return;
    }

    this.callOffService.completeVisit(this.currentVisit.id)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (result) => {
          if (result) {
            this.currentVisit = null;
          }
        },
        error: (error) => {
          console.error('Failed to complete visit', error);
        }
      });
  }

  abortVisit(): void {
    if (!this.currentVisit) {
      return;
    }

    const dialogRef = this.dialog.open(AbortVisitDialogComponent, {
      width: '500px',
      data: { visitId: this.currentVisit.id }
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe(result => {
        if (result) {
          this.currentVisit = null;
        }
      });
  }

  refreshData(): void {
    this.loadCustomerData();
  }

  getJobStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'green';
      case 'in progress':
        return 'blue';
      case 'pending':
        return 'orange';
      case 'cancelled':
        return 'red';
      default:
        return 'gray';
    }
  }
} 