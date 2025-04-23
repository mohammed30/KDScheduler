import { Component, Injector, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Router, ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-job-details',
  templateUrl: './job-details.component.html',
  styleUrls: ['./job-details.component.css']
})
export class JobDetailsComponent extends AppComponentBase implements OnInit {
  jobId: string;
  jobType: string;
  job: any;
  
  // Job status options
  jobStatuses = ['Not Started', 'In Progress', 'Pending Sign Off', 'Completed'];
  currentStatus: string = 'Not Started';
  
  constructor(
    injector: Injector,
    private router: Router,
    private route: ActivatedRoute
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.jobId = params['id'];
      this.jobType = params['type'];
      
      // Load job details based on ID and type
      this.loadJobDetails();
    });
  }
  
  loadJobDetails(): void {
    // In a real app, you would fetch this data from a service
    if (this.jobType === 'open') {
      this.job = {
        id: this.jobId,
        title: 'Call Off #' + this.jobId,
        customer: 'John Smith',
        address: '123 Main St, Anytown, US',
        phone: '(555) 123-4567',
        email: 'john@example.com',
        scheduled: '2023-05-15 09:00',
        description: 'Customer reported issues with HVAC system. Need to diagnose and repair.',
        priority: 'High',
        notes: 'Access through back gate. Gate code: 1234. Dog on premises - friendly.',
        status: 'Not Started'
      };
      this.currentStatus = this.job.status;
    } else {
      this.job = {
        id: this.jobId,
        title: 'Call Off #' + this.jobId,
        customer: 'Jane Doe',
        address: '456 Oak Ave, Sometown, US',
        phone: '(555) 987-6543',
        email: 'jane@example.com',
        completed: '2023-05-14 15:30',
        description: 'Annual HVAC maintenance service.',
        notes: 'System functioning properly. Replaced filters and cleaned ducts.',
        timeSpent: '2 hours',
        partsUsed: 'Air filter, refrigerant',
        status: 'Completed'
      };
      this.currentStatus = this.job.status;
    }
  }
  
  updateStatus(status: string): void {
    this.currentStatus = status;
    this.notify.success(`Job status updated to ${status}`);
    
    // In a real app, you would call a service to update the status
    setTimeout(() => {
      if (status === 'Completed') {
        this.notify.info('Redirecting to call-off detail...');
        // Navigate after a short delay to show the notification
        setTimeout(() => {
          this.navigateToCallOffDetail();
        }, 1000);
      }
    }, 500);
  }
  
  startJob(): void {
    this.updateStatus('In Progress');
  }
  
  completeJob(): void {
    this.updateStatus('Completed');
  }
  
  requestSignOff(): void {
    this.updateStatus('Pending Sign Off');
  }
  
  navigateToCallOffDetail(): void {
    // Navigate to the call-off detail page with the current job ID
    this.router.navigate(['/tablet/call-offs', this.jobId]);
  }
  
  goBack(): void {
    this.router.navigate(['/tablet/main']);
  }
} 