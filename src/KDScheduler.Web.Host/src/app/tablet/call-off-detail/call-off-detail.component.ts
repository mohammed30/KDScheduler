import { Component, OnInit, Inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CallOffService } from '../../services/call-off.service';
import { CallOff, Plot } from '../../models/call-off.model';
import { TabletServiceProxy } from '../services/tablet.service';
import { SampleReasonPopupComponent } from './sample-reason-popup.component';
import { Reason } from '../../call-off-app/components/extras/add-edit-extra/add-edit-extra.component';

@Component({
  selector: 'app-call-off-detail',
  templateUrl: './call-off-detail.component.html',
  styleUrls: ['./call-off-detail.component.css'],
  // providers: [CallOffService]
  providers: [TabletServiceProxy]
})
export class CallOffDetailComponent implements OnInit {
  callOff: CallOff | null = null;
  job: any = null; // Add property to store the passed job object
  siteName: string = '';
  isSelectReasonCalloffPopupVisible = false;
  selectedAbortReason: string | null = null;
  selectedReasonId: number | null = null;
  abortReasons: Reason[] = [
    { id: 1, name: 'Weather' },
    { id: 2, name: 'Can\'t Reach' },
    { id: 3, name: 'Not Enough Time' },
    { id: 4, name: 'Illness/Emergency' },
    { id: 5, name: 'Other Traders in Plot' },
    { id: 6, name: 'Other - State Reason in Notes' },
    { id: 7, name: 'Office/Staff Error' },
    { id: 8, name: 'Don\'t do on this site' },
    { id: 9, name: 'Large Gaps' },
    { id: 10, name: 'Not Fitted (State what in notes if necessary)' },
    { id: 11, name: 'Scaffold in way' },
    { id: 12, name: 'Scaffold Dropped' },
    { id: 13, name: 'Ground Works' },
    { id: 14, name: 'Tapes On' },
    { id: 15, name: 'Jet Washing' },
    { id: 16, name: 'Not Clean' },
    { id: 17, name: 'Already Done' }
  ];
  isLoading = true;
  errorMessage = '';

  colorOptions = [
    { name: 'Complete', color: '#4CAF50' },
    { name: 'In Progress', color: '#FFC107' },
    { name: 'Not Started', color: '#9E9E9E' },
    { name: 'Issues', color: '#F44336' },
    { name: 'Waiting', color: '#2196F3' }
  ];
  calloffdetails: any;
  plotdetailes: any[] = [];

  get totalPrice(): number {
    const price = this.calloffdetails?.[0]?.totalprice;
    return typeof price === 'number' ? price : 0;
  }

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    @Inject(CallOffService) private callOffService: CallOffService,
    private _TabletServiceProxy: TabletServiceProxy
  ) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras?.state?.['job']) {
      this.job = navigation.extras.state['job'];
      console.log('Job received in call-off-detail:', this.job);
    } else {
      console.warn('No job found in navigation state.');
      this.job = null;
    }
  }

  ngOnInit(): void {
this.GetCalloffdata('104036');
this.GetPlotsTablet('1974');
    const navigation = this.router.getCurrentNavigation();

    if (navigation?.extras?.state?.['job']) {
      this.job = navigation.extras.state['job'];
      console.log('Job loaded from state', this.job);
      this.processJobData();
    } else {
      this.route.params.subscribe(params => {
        const id = params['id'];
        if (id) {
          console.log('No job in state, loading call-off by ID:', id);
          this.loadCallOffDetails(id);
        } else {
          console.error('Missing call-off ID and no job object.');
          this.errorMessage = 'Missing call-off ID.';
        }
      });
    }
    // // If we have the job object from navigation, use it directly
    // if (this.job) {
    //   this.processJobData();
    // } else {
    //   // Otherwise use route params to load data
    //   this.route.params.subscribe(params => {
    //     const id = params['id'];
    //     if (id) {
    //       this.loadCallOffDetails(id);
    //     }
    //   });
    // }
  }
  GetPlotsTablet(siteId: string) {
    this._TabletServiceProxy
      .GetPlotsTablet(siteId)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          this.plotdetailes = itemsArray;
          // Log to verify call ref and date scheduled fields
          // if (this.plotdetailes.length > 0) {
          //   console.log('this.plotdetailes', this.plotdetailes);

          // }
          
         
          // Update tab counts after data is loaded
           
        },
        error: (err) => {
          console.error('Error loading open jobs:', err);
          this.calloffdetails = [];
        }
      });
  }
   GetCalloffdata(calloffId: string) {
    this._TabletServiceProxy
      .GetCalloffdata(calloffId)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          this.calloffdetails = itemsArray;
          // Log to verify call ref and date scheduled fields
          if (this.calloffdetails.length > 0) {
            console.log('this.calloffdetails', this.calloffdetails);

          }
          
         
          // Update tab counts after data is loaded
           
        },
        error: (err) => {
          console.error('Error loading open jobs:', err);
          this.calloffdetails = [];
        }
      });
  }
  /**
   * Process the job data received from navigation to create a callOff object
   */
  processJobData(): void {
    try {
      this.callOff = {
        ...this.job, // spread all properties
        site_name: this.job.site_name,
        company: this.job.company,
        datescheduled: this.job.datescheduled,
        siteNotes: this.job.siteNotes
      };
      this.isLoading = false;
    } catch (err) {
      this.errorMessage = 'Failed to process job data';
      this.isLoading = false;
    }
  }

  loadCallOffDetails(id: string): void {
    this.isLoading = true;
    
    this.callOffService.getCallOffById(id).subscribe({
      next: (callOff) => {
        this.callOff = callOff;
        this.isLoading = false;
  
        // إذا رجعلك job بعد API
        this.job = callOff?.site_name; // او حسب اسم اللي راجع من API
        this.siteName = this.job?.site_name || 'No Site Name Available';
      },
      error: (error) => {
        console.error('Error loading call-off details:', error);
        this.errorMessage = 'Failed to load call-off details.';
        this.isLoading = false;
      }
    });
  }
  

  /**
   * Get displayable job properties (for debugging or showing all job data)
   */
  getJobProperties(): string[] {
    if (!this.job) {
      return [];
    }
    
    return Object.keys(this.job).filter(key => 
      this.job[key] !== null && 
      this.job[key] !== undefined &&
      typeof this.job[key] !== 'object'
    );
  }
  
  /**
   * Format property name for display
   */
  formatPropertyName(name: string): string {
    return name
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim();
  }

  canAbortVisit(): boolean {
    return !!this.selectedAbortReason;
  }

  abortVisit(): void {
    // if (!this.callOff) {
    //   return;
    // }

    // Always show the popup first
    this.showReasonPopup();
  }

  showReasonPopup(): void {
    console.log('Opening reason popup');
    this.isSelectReasonCalloffPopupVisible = true;
  }

  onReasonSelected(reason: any): void {
    console.log('Reason selected:', reason);
    this.selectedAbortReason = reason.name;
    this.selectedReasonId = reason.id;
    this.isSelectReasonCalloffPopupVisible = false;
    
    // After selecting a reason, proceed with the abort
    if (this.callOff) {
      this.callOffService.abortCallOff(this.callOff.id, this.selectedAbortReason)
        .subscribe({
          next: () => {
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
  }

  onReasonPopupClose(): void {
    console.log('Closing reason popup');
    this.isSelectReasonCalloffPopupVisible = false;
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

  GetPlotDetails() {
    // Replace with your actual API call
    // this._TabletServiceProxy.GetPlotDetails(...).subscribe(...)
    // For now, just assign to this.plotdetailes
    // this.plotdetailes = ...;
  }

  getPlotStatusText(status: number): string {
    switch (status) {
      case 0:
        return 'Not Started';
      case 1:
        return 'In Progress';
      case 2:
        return 'Completed';
      case 3:
        return 'Aborted';
      default:
        return 'Unknown';
    }
  }

  onPlotRowClick(plot: any): void {
    // Navigate to the plot details page
    const siteId = this.route.snapshot.paramMap.get('id');
    if (siteId && plot?.id) {
      this.router.navigate(['/tablet/call-offs', siteId, 'plots', plot.id]);
    } else {
      console.error('Missing siteId or plotId for navigation');
    }
  }
}

/* Add this to your component's CSS/SCSS file:
.clickable {
  cursor: pointer;
  transition: background 0.15s;
}
.clickable:hover {
  background: #f5f7fa;
}
*/ 