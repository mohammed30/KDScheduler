import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil, debounceTime, distinctUntilChanged } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-other-jobs',
  templateUrl: './other-jobs.component.html',
  styleUrls: ['./other-jobs.component.scss']
})
export class OtherJobsComponent implements OnInit, OnDestroy {
  callOffId: string;
  siteId: string;
  loading = true;
  error: string = null;
  jobs: any[] = [];
  filteredJobs: any[] = [];
  filterControl = new FormControl('');
  
  private destroyed$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    this.siteId = '123'; // This would normally come from the call-off data
    
    if (this.siteId) {
      this.loadOtherJobs();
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

  loadOtherJobs(): void {
    this.loading = true;
    // Load jobs from service
    // For now, set some dummy data
    this.jobs = [
      { 
        id: 101, 
        title: 'HVAC Maintenance', 
        customer: 'ABC Company',
        site: 'Main Building',
        status: 'Scheduled',
        date: new Date(Date.now() + 2 * 86400000),
        priority: 'Medium',
        plotName: 'Building A',
        scheduledDate: new Date(Date.now() + 2 * 86400000),
        estimatedDuration: 120,
        assignedTo: 'John Smith',
        createdAt: new Date(Date.now() - 10 * 86400000),
        description: 'Regular maintenance of HVAC systems',
        tasks: [
          { 
            id: 1001, 
            title: 'Inspect air filters',
            description: 'Check and replace if necessary',
            status: 'Completed'
          },
          { 
            id: 1002, 
            title: 'Check refrigerant levels',
            description: 'Ensure proper cooling operation',
            status: 'Pending'
          }
        ]
      },
      { 
        id: 102, 
        title: 'Plumbing Repair', 
        customer: 'ABC Company',
        site: 'Main Building',
        status: 'In Progress',
        date: new Date(),
        priority: 'High',
        plotName: 'Building B',
        scheduledDate: new Date(),
        estimatedDuration: 90,
        assignedTo: 'Mike Johnson',
        createdAt: new Date(Date.now() - 3 * 86400000),
        description: 'Fix leaking pipes in restroom',
        tasks: [
          { 
            id: 1003, 
            title: 'Locate leak source',
            description: 'Identify the exact location',
            status: 'Completed'
          },
          { 
            id: 1004, 
            title: 'Replace damaged pipes',
            description: 'Install new pipes and fittings',
            status: 'In Progress'
          }
        ]
      },
      { 
        id: 103, 
        title: 'Electrical Inspection', 
        customer: 'ABC Company',
        site: 'Main Building',
        status: 'Completed',
        date: new Date(Date.now() - 5 * 86400000),
        priority: 'Low',
        plotName: 'Building C',
        scheduledDate: new Date(Date.now() - 5 * 86400000),
        estimatedDuration: 60,
        assignedTo: 'Sarah Williams',
        createdAt: new Date(Date.now() - 15 * 86400000),
        description: 'Annual electrical system inspection',
        tasks: [
          { 
            id: 1005, 
            title: 'Check circuit breakers',
            description: 'Ensure proper operation',
            status: 'Completed'
          },
          { 
            id: 1006, 
            title: 'Test emergency systems',
            description: 'Verify backup power functionality',
            status: 'Completed'
          }
        ]
      }
    ];
    this.filteredJobs = [...this.jobs];
    this.loading = false;
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'status-completed';
      case 'in progress':
        return 'status-in-progress';
      case 'scheduled':
        return 'status-scheduled';
      default:
        return '';
    }
  }

  viewJobDetails(jobId: number): void {
    console.log(`Navigating to job ${jobId}`);
    // Navigate to job details
  }
  
  refresh(): void {
    this.loadOtherJobs();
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
      job.status.toLowerCase().includes(lowerCaseFilter) ||
      job.priority.toLowerCase().includes(lowerCaseFilter) ||
      job.assignedTo.toLowerCase().includes(lowerCaseFilter)
    );
  }
  
  getTaskStatusIcon(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed':
        return 'check_circle';
      case 'in progress':
        return 'pending';
      case 'pending':
        return 'schedule';
      case 'cancelled':
        return 'cancel';
      default:
        return 'help';
    }
  }
} 