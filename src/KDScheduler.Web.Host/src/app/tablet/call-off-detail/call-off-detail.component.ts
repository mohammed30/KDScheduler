import { Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { CallOff, Plot } from '../../models/call-off.model';

@Component({
  selector: 'app-call-off-detail',
  templateUrl: './call-off-detail.component.html',
  styleUrls: ['./call-off-detail.component.css'],
  providers: [CallOffService]
})
export class CallOffDetailComponent implements OnInit {
  callOff: CallOff | null = null;
  abortReasons: string[] = [
    'Customer not available',
    'Weather conditions',
    'Access issues',
    'Materials not available',
    'Equipment failure',
    'Safety concerns',
    'Other'
  ];
  selectedAbortReason: string = '';
  isLoading = true;
  errorMessage = '';

  colorOptions = [
    { name: 'Complete', color: '#4CAF50' },
    { name: 'In Progress', color: '#FFC107' },
    { name: 'Not Started', color: '#9E9E9E' },
    { name: 'Issues', color: '#F44336' },
    { name: 'Waiting', color: '#2196F3' }
  ];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    @Inject(CallOffService) private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.loadCallOffDetails(id);
      }
    });
  }

  loadCallOffDetails(id: string): void {
    this.isLoading = true;
    this.callOffService.getCallOffById(id).subscribe({
      next: (callOff) => {
        this.callOff = callOff;
        this.isLoading = false;
      },
      error: (error) => {
        this.errorMessage = 'Failed to load call-off details';
        this.isLoading = false;
        console.error('Error loading call-off details:', error);
      }
    });
  }

  canAbortVisit(): boolean {
    return !!this.selectedAbortReason;
  }

  abortVisit(): void {
    if (!this.callOff || !this.selectedAbortReason) {
      return;
    }

    this.callOffService.abortCallOff(this.callOff.id, this.selectedAbortReason)
      .subscribe({
        next: () => {
          // Update the local callOff status
          if (this.callOff) {
            this.callOff.status = 'Aborted';
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to abort call-off';
          console.error('Error aborting call-off:', error);
        }
      });
  }

  abortPlot(plot: Plot): void {
    if (!this.callOff) {
      return;
    }

    this.callOffService.abortPlot(this.callOff.id, plot.id)
      .subscribe({
        next: () => {
          // Update the plot status locally
          const plotIndex = this.callOff?.plots.findIndex(p => p.id === plot.id) ?? -1;
          if (plotIndex !== -1 && this.callOff) {
            this.callOff.plots[plotIndex].status = 'Aborted';
          }
        },
        error: (error) => {
          this.errorMessage = 'Failed to abort plot';
          console.error('Error aborting plot:', error);
        }
      });
  }

  getPlotStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'completed';
      case 'in progress':
        return 'in-progress';
      case 'not started':
        return 'not-started';
      case 'aborted':
        return 'aborted';
      default:
        return 'not-started';
    }
  }

  viewOtherJobs(): void {
    if (!this.callOff?.location) {
      return;
    }
    
    this.router.navigate(['/tablet/location-jobs', this.callOff.location.id]);
  }
} 