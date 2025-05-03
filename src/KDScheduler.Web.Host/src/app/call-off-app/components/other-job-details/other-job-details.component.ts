import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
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
  color?: string;
  tasks?: any[];
}

@Component({
  selector: 'app-other-job-details',
  templateUrl: './other-job-details.component.html',
  styleUrls: ['./other-job-details.component.scss']
})
export class OtherJobDetailsComponent implements OnInit, OnDestroy {
  callOffId: string;
  jobId: string;
  loading = true;
  error: string = null;
  plot: Plot = null;
  isSaving = false;
  
  private destroyed$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private callOffService: CallOffService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    console.log('OtherJobDetailsComponent initialized, URL:', this.router.url);
    
    // Check URL directly for job ID first
    this.extractJobIdFromUrl();
    
    // Then check route parameters
    const params = this.route.snapshot.paramMap;
    const paramJobId = params.get('jobId');
    this.callOffId = params.get('id');
    
    if (paramJobId) {
      console.log('Found jobId in route params:', paramJobId);
      this.jobId = paramJobId;
      this.loadJobDetails(); // Load details from param jobId
    } else if (this.jobId) {
      console.log('Using jobId extracted from URL:', this.jobId);
      // Already loaded from URL extraction
    } else {
      console.error('No job ID found in URL or route params');
      this.error = 'No job ID provided. Unable to load job details.';
      this.loading = false;
    }
    
    // Subscribe to route parameter changes to handle navigation within the component
    this.route.paramMap.pipe(takeUntil(this.destroyed$)).subscribe(params => {
      // Get parameters from the route
      const newJobId = params.get('jobId');
      
      // Only reload if the jobId has changed and is not null
      if (newJobId && newJobId !== this.jobId) {
        console.log(`Job ID changed from ${this.jobId} to ${newJobId}, reloading details`);
        this.jobId = newJobId;
        this.callOffId = params.get('id');
        this.loadJobDetails();
      }
    });
  }
  
  private extractJobIdFromUrl(): void {
    // Try to extract jobId from the URL path
    const urlSegments = this.router.url.split('/');
    console.log('Extracting job ID from URL segments:', urlSegments);
    
    // Check for both job-details and other-job-details in the URL
    const jobDetailsIndex = urlSegments.findIndex(segment => 
      segment === 'job-details' || segment === 'other-job-details');
    
    if (jobDetailsIndex >= 0 && jobDetailsIndex < urlSegments.length - 1) {
      this.jobId = urlSegments[jobDetailsIndex + 1];
      console.log(`Found job ID ${this.jobId} in URL at position ${jobDetailsIndex + 1} after ${urlSegments[jobDetailsIndex]}`);
    } else {
      console.log('No job-details or other-job-details segment found in URL');
    }
  }
  
  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  loadJobDetails(): void {
    if (!this.jobId) {
      console.error('Attempting to load job details without a job ID');
      this.error = 'No job ID provided. Unable to load job details.';
      this.loading = false;
      return;
    }
    
    this.loading = true;
    this.error = null;
    this.plot = null; // Reset plot data when loading new details
    
    console.log(`Loading job details for jobId: ${this.jobId}`);
    
    // For demonstration purposes, we'll create different mock data based on job ID
    setTimeout(() => {
      try {
        // Create a plot object with the jobId from the URL
        switch(this.jobId) {
          case '1':
            this.plot = {
              id: '1',
              floors: '- floors',
              rooms: 'x3 rooms',
              metres: 'N/A',
              photoCount: 0,
              hasNotes: false,
              status: 'NOT STARTED',
              isFlooringService: true,
              notes: 'Floor Cleaning - Building A',
              color: null
            };
            break;
          case '2':
            this.plot = {
              id: '2',
              floors: '- floors',
              rooms: 'x1 room',
              metres: 'N/A',
              photoCount: 2,
              hasNotes: true,
              status: 'COMPLETED',
              isFlooringService: true,
              notes: 'Office 203 carpet replaced on schedule',
              color: '#9c27b0'
            };
            break;
          case '3':
            this.plot = {
              id: '3',
              floors: '- floors',
              rooms: 'x1 room',
              metres: 'N/A',
              photoCount: 1,
              hasNotes: true,
              status: 'PART COMPLETED',
              isFlooringService: true,
              notes: 'Waiting for additional materials',
              color: null
            };
            break;
          default:
            this.plot = {
              id: this.jobId,
              floors: '- floors',
              rooms: 'x5 rooms',
              metres: 'N/A',
              photoCount: 0,
              hasNotes: false,
              status: 'NOT STARTED',
              isFlooringService: true,
              notes: '',
              color: null
            };
        }
        
        console.log('Job details loaded successfully:', this.plot);
        this.loading = false;
      } catch (err) {
        console.error('Error creating plot object:', err);
        this.error = 'Failed to load job details. Please try again.';
        this.loading = false;
      }
    }, 500);
    
    // In a real application, you would call the service:
    // this.callOffService.getJobDetails(this.jobId)
    //   .pipe(takeUntil(this.destroyed$))
    //   .subscribe(
    //     (data) => {
    //       this.plot = data;
    //       console.log('Job details loaded successfully:', this.plot);
    //       this.loading = false;
    //     },
    //     (error) => {
    //       console.error('Error loading job details:', error);
    //       this.error = 'Failed to load job details: ' + error.message;
    //       this.loading = false;
    //     }
    //   );
  }

  updateStatus(status: string): void {
    if (this.plot) {
      this.plot.status = status;
    }
  }

  saveDetails(): void {
    if (!this.plot) return;
    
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
    // this.callOffService.updateJobDetails(this.jobId, this.plot)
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
    console.log('Navigating back from job details with context:', {
      callOffId: this.callOffId,
      jobId: this.jobId,
      currentUrl: this.router.url
    });
    
    try {
      if (this.callOffId) {
        // If we have a callOffId, return to the jobs list within that call-off
        this.router.navigate(['/call-off', this.callOffId, 'jobs']).then(
          success => {
            console.log('Navigation back to call-off jobs result:', success);
            if (!success) {
              console.error('Navigation to call-off jobs failed, trying other-jobs');
              // If that fails, try the general other-jobs route
              this.router.navigate(['/other-jobs']);
            }
          },
          error => {
            console.error('Navigation back to call-off jobs error:', error);
            this.router.navigate(['/other-jobs']);
          }
        );
      } else {
        // If no callOffId, navigate to the general other-jobs list
        this.router.navigate(['/other-jobs']).then(
          success => {
            console.log('Navigation back to other-jobs result:', success);
            if (!success) {
              console.error('Navigation to other-jobs failed, trying home');
              // If navigation fails, try the root route as fallback
              this.router.navigate(['/']);
            }
          },
          error => {
            console.error('Navigation back to other-jobs error:', error);
            // Try to navigate to the root route if there's an error
            this.router.navigate(['/']);
          }
        );
      }
    } catch (error) {
      console.error('Navigation error in goBack:', error);
      // Final fallback - try to navigate to root
      this.router.navigate(['/']);
    }
  }

  selectColor(): void {
    // In a real application, this would open a color picker dialog
    // For now, just assign a mock color
    if (this.plot) {
      this.plot.color = '#3f51b5';
      this.snackBar.open('Color selected', 'Close', { duration: 2000 });
    }
  }

  cancel(): void {
    this.goBack();
  }
} 