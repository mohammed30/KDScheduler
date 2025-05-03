import { Component, Injector, OnInit, OnDestroy } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router, NavigationExtras } from '@angular/router';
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
  
  //
  
  constructor(
    injector: Injector,
    private router: Router,
    private _TabletServiceProxy: TabletServiceProxy
  ) {
    super(injector);
  }

  ngOnInit(): void {
    // Ensure tenant ID is set to 1 for tablet access
    this.setTabletTenantId();
    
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
    // Ensure tenant ID is set to 1 before API call
    this.setTabletTenantId();
    
    this._TabletServiceProxy
      .GetCompletedJobs(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          // Map the completed jobs data
          this.CompletedJobs = itemsArray.map((item) => item.plotService);
          // console.log(this.CompletedJobs, 'CompletedJobs');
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
    // Ensure tenant ID is set to 1 before API call
    this.setTabletTenantId();
    
    this._TabletServiceProxy
      .GetOpenedJobs(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          // console.log(response, 'response');
          const itemsArray = response.body.result.items;
          this.OpenedJobs = itemsArray;
          
          // Log to verify call ref and date scheduled fields
          if (this.OpenedJobs.length > 0) {
            console.log('Sample job data - Call Ref:', this.OpenedJobs[0].callref);
            console.log('Sample job data - Date Scheduled:', this.OpenedJobs[0].datescheduled);
          }
          
          // console.log(this.OpenedJobs, 'OpenedJobs');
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
  
  viewJobDetailsOpen(job: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
  
    if (job) {
      // Ensure tenant ID is set to 1 before navigation
      this.setTabletTenantId();
      
      const navigationExtras: NavigationExtras = {
        state: { job }
      };
  
      // لازم تبعت ID جوه الــ URL نفسه مش بس تعتمد على state
      this.router.navigate(['/call-off-app', job.plotService_id, 'overview'], navigationExtras);
    } else {
      console.error('No job data to navigate with.');
    }
  }
  
  
  viewJobDetails(type: string, id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    // Ensure tenant ID is set to 1 before navigation
    this.setTabletTenantId();
    
    if (type === 'open') {
      // Find the complete job object
      const job = this.OpenedJobs.find(j => j.plotService_id === id);
      
      if (job) {
        // Create navigation extras to pass the job object in router state
        const navigationExtras: NavigationExtras = {
          state: { job }
        };
        
        // Navigate with the job object in state
        this.router.navigate(['/call-off-app', id, 'overview'], navigationExtras);
      } else {
        // Fallback to just passing ID if job not found
        this.router.navigate(['/call-off-app', id, 'overview']);
      }
    } else {
      // For completed jobs, keep the existing navigation
      this.router.navigate([`/tablet/job/${type}/${id}`]);
    }
  }
  
  viewCallOffDetails(id: number, event?: Event): void {
    if (event) {
      event.stopPropagation(); // Prevent the card click from triggering when button is clicked
    }
    
    // Ensure tenant ID is set to 1 before navigation
    this.setTabletTenantId();
    
    // Find the job using the id to get its call reference
    const job = this.OpenedJobs.find(j => j.plotService_id === id);
    
    if (job) {
      // Create navigation extras to pass the job object in router state
      const navigationExtras: NavigationExtras = {
        state: { job }
      };
      
      if (job.callref) {
        // If job has a call reference, navigate to overview with that reference
        // and pass the entire job object
        console.log(`Navigating to overview with call ref: ${job.callref}`);
        this.router.navigate(['/call-off-app/overview', job.callref], navigationExtras);
      } else {
        // Pass the job object even when using the ID-based route
        console.log(`Navigating to call-off details with ID: ${id}`);
        this.router.navigate(['/tablet/call-offs', id], navigationExtras);
      }
    } else {
      // Fallback if job not found
      console.log(`Navigating to call-off details with ID only: ${id}`);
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
  
  private setTabletTenantId(): void {
    // Set tenant ID to 1 explicitly for tablet app
    // This uses the ABP framework's method to set the tenant ID cookie
    abp.multiTenancy.setTenantIdCookie(1);
  }
} 