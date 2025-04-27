import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router } from '@angular/router';
import { TabletServiceProxy } from '../services/tablet.service';

@Component({
  selector: 'app-tablet-main',
  templateUrl: './main.component.html',
  styleUrls: ['./main.component.css'],
  providers: [TabletServiceProxy]
})
export class MainComponent extends AppComponentBase implements OnInit, OnDestroy {
  currentDateTime: Date = new Date();
  private dateTimeInterval: any;
  
  // Tab management
  selectedTabIndex = 0;
  tabs = [
    { text: 'Open Jobs' },
    { text: 'Completed Jobs' }
  ];
  
  // Remove the static mock data for open jobs
  // Initialize as empty arrays instead of static data
  OpenedJobs: any[] = [];
  CompletedJobs: any[] = [];
  callOffs: any[] = []; // Initialize as empty array
  
  // Mock call-off data
  // callOffs = [
  //   { id: 201, title: 'Call Off #201', customer: 'Emma Wilson', location: 'North Tower Site', status: 'In Progress', amount: 1250.00 },
  //   { id: 202, title: 'Call Off #202', customer: 'James Miller', location: 'East Wing Project', status: 'Not Started', amount: 950.50 },
  //   { id: 203, title: 'Call Off #203', customer: 'Olivia Brown', location: 'South Plaza Development', status: 'In Progress', amount: 2100.00 },
  //   { id: 204, title: 'Call Off #204', customer: 'Noah Davis', location: 'West Street Renovation', status: 'In Progress', amount: 1575.25 },
  //   { id: 205, title: 'Call Off #205', customer: 'Sophia Clark', location: 'Downtown Office Building', status: 'Not Started', amount: 780.00 },
  // ];
  
  constructor(
    injector: Injector,
    private router: Router,
    private _TabletServiceProxy: TabletServiceProxy
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.GetCompletedJobs('1');
    this.GetOpenedJobs('1');
    
    // Update the current date time every minute
    this.dateTimeInterval = setInterval(() => {
      this.currentDateTime = new Date();
    }, 60000);
  }

  ngOnDestroy(): void {
    // Clear the interval when component is destroyed
    if (this.dateTimeInterval) {
      clearInterval(this.dateTimeInterval);
    }
  }
  
  updateTabCounts(): void {
    const openCount = this.OpenedJobs.length;
    const completedCount = this.CompletedJobs.length;
    
    this.tabs[0].text = `Open Jobs (${openCount})`;
    this.tabs[1].text = `Completed Jobs (${completedCount})`;
  }

  selectTab(e: any): void {
    if (e && e.component) {
      this.selectedTabIndex = e.component.option('selectedIndex');
    }
  }
  
  GetCompletedJobs(siteid: string) {
    this._TabletServiceProxy
      .GetCompletedJobs(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          // Map the completed jobs data
          this.CompletedJobs = itemsArray.map((item) => item.plotService);
          console.log(this.CompletedJobs, 'CompletedJobs');
          // Update tab counts after data is loaded
          this.updateTabCounts();
        },
        error: (err) => {
          console.error('Error loading completed jobs:', err);
          this.notify.error('Failed to load completed jobs');
          this.CompletedJobs = [];
          this.updateTabCounts();
        }
      });
  }
  
  GetOpenedJobs(siteid: string) {
    this._TabletServiceProxy
      .GetOpenedJobs(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          console.log(response, 'response');
          const itemsArray = response.body.result.items;
          this.OpenedJobs = itemsArray;
          
          // Log to verify call ref and date scheduled fields
          if (this.OpenedJobs.length > 0) {
            console.log('Sample job data - Call Ref:', this.OpenedJobs[0].callref);
            console.log('Sample job data - Date Scheduled:', this.OpenedJobs[0].datescheduled);
          }
          
          console.log(this.OpenedJobs, 'OpenedJobs');
          // Update tab counts after data is loaded
          this.updateTabCounts();
        },
        error: (err) => {
          console.error('Error loading open jobs:', err);
          this.notify.error('Failed to load open jobs');
          this.OpenedJobs = [];
          this.updateTabCounts();
        }
      });
  }
  
  viewJobDetails(type: string, id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    if (type === 'open') {
      // For open jobs, navigate to the overview component
      this.router.navigate(['/call-off-app', id, 'overview']);
    } else {
      // For completed jobs, keep the existing navigation
      this.router.navigate([`/tablet/job/${type}/${id}`]);
    }
  }
  
  viewCallOffDetails(id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    // Find the job using the id to get its call reference
    const job = this.OpenedJobs.find(j => j.plotService_id === id);
    
    if (job && job.callref) {
      // If job has a call reference, navigate to overview with that reference
      console.log(`Navigating to overview with call ref: ${job.callref}`);
      this.router.navigate(['/call-off-app/overview', job.callref]);
    } else {
      // Fall back to the original navigation if no call reference is found
      console.log(`Navigating to call-off details with ID: ${id}`);
      this.router.navigate(['/tablet/call-offs', id]);
    }
  }

  logout(): void {
    this.notify.info('Logging out...');
    
    // Simulate logout with a small delay
    setTimeout(() => {
      this.router.navigate(['/tablet-login']);
    }, 500);
  }
} 