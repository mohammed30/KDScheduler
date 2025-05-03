import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';
import { MatSnackBar } from '@angular/material/snack-bar';

interface Plot {
  id: string;
  floors: string;
  rooms: string;
  metres: string;
  photoCount: number;
  hasNotes: boolean;
  status: string;
  isFlooringService?: boolean;
  notes?: string;
  tasks?: any[];
  color?: string;
}

@Component({
  selector: 'app-other-jobs',
  templateUrl: './other-jobs.component.html',
  styleUrls: ['./other-jobs.component.scss']
})
export class OtherJobsComponent implements OnInit, OnDestroy {
  callOffId: string;
  jobId: string;
  loading = true;
  error: string = null;
  navigationError: string = null;
  jobs: any[] = [];
  filteredJobs: any[] = [];
  filterControl = new FormControl('');
  activeTab = 'checklist'; // Default active tab
  selectedPlot: Plot = null;
  isSaving = false;
  
  private destroyed$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private callOffService: CallOffService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    // Get route parameters
    this.callOffId = this.route.snapshot.paramMap.get('id');
    this.jobId = this.route.snapshot.paramMap.get('jobId');
    
    console.log('Init OtherJobsComponent with callOffId:', this.callOffId, 'jobId:', this.jobId);
    
    // If jobId is not in the route params, check if we're on the job-details route
    if (!this.jobId && this.router.url.includes('/job-details/')) {
      const urlSegments = this.router.url.split('/');
      const jobIdIndex = urlSegments.findIndex(segment => segment === 'job-details') + 1;
      if (jobIdIndex > 0 && jobIdIndex < urlSegments.length) {
        this.jobId = urlSegments[jobIdIndex];
        console.log('Extracted jobId from URL:', this.jobId);
      }
    }
    
    // If we have a jobId, load the job details
    if (this.jobId) {
      this.loadJobDetails();
    } else {
      this.loadJobsList();
    }
    
    // Setup filter
    this.filterControl.valueChanges
      .pipe(
        takeUntil(this.destroyed$),
        debounceTime(300),
        distinctUntilChanged()
      )
      .subscribe(value => {
        this.applyFilter(value);
      });
  }
  
  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  loadJobsList(): void {
    this.loading = true;
    
    // For demonstration purposes, creating mock data
    setTimeout(() => {
      this.jobs = [
        {
          id: '1',
          title: 'Floor Cleaning - Building A',
          plotName: 'Plot 8',
          scheduledDate: new Date(),
          status: 'NOT STARTED'
        },
        {
          id: '2',
          title: 'Carpet Replacement - Office 203',
          plotName: 'Plot 10',
          scheduledDate: new Date(),
          status: 'COMPLETED'
        },
        {
          id: '3',
          title: 'Tile Repair - Kitchen Area',
          plotName: 'Plot 12',
          scheduledDate: new Date(),
          status: 'PART COMPLETED'
        }
      ];
      
      this.filteredJobs = [...this.jobs];
      this.loading = false;
    }, 500);
  }

  loadJobDetails(): void {
    if (!this.jobId) {
      this.error = 'No job ID provided. Unable to load job details.';
      this.loading = false;
      return;
    }
    
    this.loading = true;
    this.error = null;
    
    console.log('Loading job details for jobId:', this.jobId);
    
    // For demonstration purposes, creating mock data for the job detail view
    setTimeout(() => {
      // Use the jobId from the route to create a mock plot object
      this.selectedPlot = {
        id: this.jobId,
        floors: '- floors',
        rooms: 'x5 rooms',
        metres: 'N/A',
        photoCount: 0,
        hasNotes: false,
        status: 'NOT STARTED',
        isFlooringService: true,
        notes: '',
        tasks: []
      };
      
      this.loading = false;
    }, 500);
  }

  updateStatus(status: string): void {
    if (this.selectedPlot) {
      this.selectedPlot.status = status;
    }
  }

  saveDetails(): void {
    if (!this.selectedPlot) return;
    
    this.isSaving = true;
    
    // Mock API call to save the details
    setTimeout(() => {
      this.isSaving = false;
      this.snackBar.open('Job details saved successfully', 'Close', {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'bottom'
      });
      
      // Navigate back to the jobs list
      this.goBack();
    }, 1000);
    
    // In a real application, you would call the service:
    // this.callOffService.updateJobDetails(this.jobId, this.selectedPlot)
    //   .pipe(takeUntil(this.destroyed$))
    //   .subscribe(
    //     () => {
    //       this.isSaving = false;
    //       this.snackBar.open('Job details saved successfully', 'Close', {
    //         duration: 3000
    //       });
    //       this.goBack();
    //     },
    //     error => {
    //       this.isSaving = false;
    //       this.snackBar.open('Failed to save job details: ' + error.message, 'Close', {
    //         duration: 5000
    //       });
    //     }
    //   );
  }

  openPhotoEvidence(): void {
    if (!this.jobId) {
      console.error('Cannot navigate to photos: jobId is missing');
      this.snackBar.open('Unable to open photo evidence. Missing job information.', 'Close', {
        duration: 3000
      });
      return;
    }
    
    console.log('Opening photo evidence for job:', {
      jobId: this.jobId,
      callOffId: this.callOffId
    });
    
    try {
      let navigationTarget: any[];
      
      if (this.callOffId) {
        // Navigate within call-off context
        navigationTarget = ['/call-off', this.callOffId, 'job', this.jobId, 'photos'];
      } else {
        // Navigate in standalone context
        navigationTarget = ['/job', this.jobId, 'photos'];
      }
      
      console.log(`Navigating to photos: ${navigationTarget.join('/')}`);
      
      this.router.navigate(navigationTarget).then(
        success => {
          if (!success) {
            console.error('Navigation to photos failed');
            this.snackBar.open('Failed to open photo evidence. Please try again.', 'Close', {
              duration: 3000
            });
          }
        },
        error => {
          console.error('Navigation to photos error:', error);
          this.snackBar.open('An error occurred while opening photo evidence.', 'Close', {
            duration: 3000
          });
        }
      );
    } catch (error) {
      console.error('Error navigating to photos:', error);
      this.snackBar.open('An error occurred while opening photo evidence.', 'Close', {
        duration: 3000
      });
    }
  }

  goBack(): void {
    if (this.jobId) {
      // If we're in the job details, go back to the jobs list
      if (this.callOffId) {
        this.router.navigate(['/call-off', this.callOffId, 'jobs']);
      } else {
        this.router.navigate(['/other-jobs']);
      }
    } else {
      // If we're in the jobs list, go back to the call-off or to the main page
      if (this.callOffId) {
        this.router.navigate(['/call-off', this.callOffId]);
      } else {
        this.router.navigate(['/']);
      }
    }
  }

  navigateToJobDetails(jobId: string): void {
    if (!jobId) {
      console.error('Cannot navigate to job details: jobId is null or undefined');
      this.navigationError = 'Unable to navigate to job details: Missing job ID';
      return;
    }
    
    // Log the current navigation state
    console.log('Navigating to job details:', {
      jobId,
      callOffId: this.callOffId,
      currentUrl: this.router.url,
      usingCallOffContext: !!this.callOffId
    });
    
    try {
      // Clear any previous navigation errors
      this.navigationError = null;
      
      // Determine the appropriate URL based on whether we have a callOffId
      let navigationTarget: any[];
      
      if (this.callOffId) {
        // If we have a callOffId, navigate within the call-off context
        navigationTarget = ['/call-off', this.callOffId, 'job', jobId];
        console.log(`Navigating with call-off context: ${navigationTarget.join('/')}`);
      } else {
        // Otherwise navigate to the other-job-details route instead of job-details
        navigationTarget = ['/other-job-details', jobId];
        console.log(`Navigating without call-off context: ${navigationTarget.join('/')}`);
      }
      
      this.router.navigate(navigationTarget).then(
        success => {
          console.log('Navigation result:', success);
          if (!success) {
            console.error('Primary navigation failed - trying fallback route');
            
            // Fallback to alternative route if primary navigation fails
            const fallbackUrl = `/other-job-details/${jobId}`;
            console.log(`Trying fallback navigation to: ${fallbackUrl}`);
            
            this.router.navigateByUrl(fallbackUrl).then(
              fallbackSuccess => {
                if (!fallbackSuccess) {
                  console.error('Fallback navigation also failed');
                  this.navigationError = 'Failed to navigate to job details. Please try again.';
                }
              },
              fallbackError => {
                console.error('Fallback navigation error:', fallbackError);
                this.navigationError = 'An error occurred while navigating to job details. Please try again.';
              }
            );
          }
        },
        error => {
          console.error('Navigation error:', error);
          this.navigationError = 'An error occurred while navigating to job details. Please try again.';
        }
      );
    } catch (error) {
      console.error('Navigation error:', error);
      this.navigationError = 'An error occurred while navigating to job details. Please try again.';
    }
  }

  setActiveTab(tabName: string): void {
    this.activeTab = tabName;
  }

  getStatusClass(status: string): string {
    return 'status-' + status.toLowerCase().replace(' ', '-');
  }
  
  refresh(): void {
    if (this.jobId) {
      this.loadJobDetails();
    } else {
      this.loadJobsList();
    }
  }
  
  applyFilter(filterValue: string): void {
    if (!filterValue) {
      this.filteredJobs = [...this.jobs];
      return;
    }
    
    const lowerCaseFilter = filterValue.toLowerCase();
    this.filteredJobs = this.jobs.filter(job => 
      job.title.toLowerCase().includes(lowerCaseFilter) ||
      job.plotName.toLowerCase().includes(lowerCaseFilter) ||
      job.status.toLowerCase().includes(lowerCaseFilter)
    );
  }

  clearNavigationError(): void {
    this.navigationError = null;
  }
} 