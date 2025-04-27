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
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss']
})
export class OverviewComponent implements OnInit, OnDestroy {
  customerId: string;
  callOffId: string; // Added for compatibility
  customer: Customer;
  customerName: string = '';
  customerAddress: string = '';
  customerPhone: string = '';
  colors: any[] = [];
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
    // Extract callref from the route params instead of id
    this.route.params.subscribe(params => {
      const callref = params['callref'];
      if (callref) {
        console.log('Loading data for call reference:', callref);
        this.customerId = callref; // Store callref as customerId for compatibility
        this.loadData(callref);
      } else {
        console.error('No call reference provided in route');
        this.error = 'No call reference provided';
        this.loading = false;
      }
    });
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  loadData(callref: string): void {
    this.loading = true;
    this.error = null;
    console.log(`Loading data for call reference: ${callref}`);
    
    // Load customer info by call reference
    this.callOffService.getCustomerInfoByCallRef(callref)
      .pipe(finalize(() => {
        // Continue with loading the rest of the data with this callref
        this.callOffService.getColors()
          .pipe(finalize(() => {
            this.callOffService.getPlotsByCallRef(callref)
              .pipe(finalize(() => {
                this.loading = false;
              }))
              .subscribe({
                next: (plots) => {
                  this.plots = plots;
                },
                error: (error) => {
                  console.error('Error loading plots:', error);
                }
              });
          }))
          .subscribe({
            next: (colors) => {
              this.colors = colors;
            },
            error: (error) => {
              console.error('Error loading colors:', error);
            }
          });
      }))
      .subscribe({
        next: (customer) => {
          this.customer = customer;
          this.customerName = customer.name;
          this.customerAddress = customer.address;
          this.customerPhone = customer.phone;
          
          // Load current visit data
          this.loadCurrentVisit();
          this.loadJobs();
          this.loadJobCounts();
        },
        error: (error) => {
          console.error('Error loading customer data:', error);
          this.error = 'Failed to load customer data';
          this.loading = false;
        }
      });
  }

  loadCurrentVisit(): void {
    if (!this.callOffId) {
      console.error('Cannot load current visit: callOffId is not defined');
      return;
    }
    
    this.callOffService.getCurrentVisit(this.callOffId)
      .subscribe({
        next: (visit) => {
          this.currentVisit = visit;
          console.log('Current visit loaded:', visit);
        },
        error: (error) => {
          console.error('Error loading current visit:', error);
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
    this.loadData(this.customerId);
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