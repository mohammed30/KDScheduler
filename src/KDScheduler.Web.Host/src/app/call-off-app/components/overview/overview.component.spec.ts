import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { MatDialogModule } from '@angular/material/dialog';
import { of, throwError } from 'rxjs';
import { OverviewComponent } from './overview.component';
import { CallOffService } from '../../services/call-off.service';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { 
  Customer, 
  Job, 
  Plot, 
  VisitDetails 
} from '../../models/call-off.models';

describe('OverviewComponent', () => {
  let component: OverviewComponent;
  let fixture: ComponentFixture<OverviewComponent>;
  let callOffServiceSpy: jasmine.SpyObj<CallOffService>;

  const mockCustomer: Customer = {
    id: '1',
    name: 'Test Customer',
    address: '123 Test St',
    phone: '123-456-7890',
    email: 'test@example.com',
    contactPerson: 'John Doe'
  };

  const mockPlots: Plot[] = [
    {
      id: '1',
      name: 'Plot 1',
      tasks: [],
      description: 'Test Plot 1',
      status: 'Active',
      estimatedTime: 60,
      assignedTo: 'User1',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const mockJobs: Job[] = [
    {
      id: '1',
      title: 'Job 1',
      description: 'Test Job 1',
      plotId: '1',
      plotName: 'Plot 1',
      status: 'Pending',
      priority: 'High',
      scheduledDate: new Date(),
      estimatedDuration: 60,
      assignedTo: 'User1',
      createdAt: new Date(),
      updatedAt: new Date()
    }
  ];

  const mockVisit: VisitDetails = {
    id: '1',
    customerId: '1',
    date: new Date(),
    status: 'In Progress',
    notes: 'Test visit',
    createdBy: 'User1',
    createdAt: new Date(),
    updatedAt: new Date(),
    completedAt: null
  };

  const mockJobCounts = {
    pending: 5,
    'in progress': 3,
    completed: 10,
    cancelled: 2
  };

  beforeEach(async () => {
    const callOffService = jasmine.createSpyObj('CallOffService', [
      'getCustomerInfo',
      'getPlots',
      'getJobs',
      'getCurrentVisit',
      'getJobCounts',
      'startVisit',
      'completeVisit'
    ]);

    await TestBed.configureTestingModule({
      declarations: [OverviewComponent],
      imports: [
        RouterTestingModule,
        MatDialogModule,
        NoopAnimationsModule,
        MatButtonModule,
        MatCardModule,
        MatIconModule,
        MatListModule,
        MatProgressSpinnerModule,
        MatTabsModule
      ],
      providers: [
        { provide: CallOffService, useValue: callOffService },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap({ id: '1' })
            }
          }
        }
      ]
    }).compileComponents();

    callOffServiceSpy = TestBed.inject(CallOffService) as jasmine.SpyObj<CallOffService>;
  });

  beforeEach(() => {
    callOffServiceSpy.getCustomerInfo.and.returnValue(of(mockCustomer));
    callOffServiceSpy.getPlots.and.returnValue(of(mockPlots));
    callOffServiceSpy.getJobs.and.returnValue(of(mockJobs));
    callOffServiceSpy.getCurrentVisit.and.returnValue(of(mockVisit));
    callOffServiceSpy.getJobCounts.and.returnValue(of(mockJobCounts));

    fixture = TestBed.createComponent(OverviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load customer data on init', () => {
    expect(callOffServiceSpy.getCustomerInfo).toHaveBeenCalledWith('1');
    expect(component.customer).toEqual(mockCustomer);
    expect(component.loading).toBeFalse();
  });

  it('should load plots, jobs, current visit, and job counts', () => {
    expect(callOffServiceSpy.getPlots).toHaveBeenCalledWith('1');
    expect(callOffServiceSpy.getJobs).toHaveBeenCalledWith('1');
    expect(callOffServiceSpy.getCurrentVisit).toHaveBeenCalledWith('1');
    expect(callOffServiceSpy.getJobCounts).toHaveBeenCalledWith('1');

    expect(component.plots).toEqual(mockPlots);
    expect(component.jobs).toEqual(mockJobs);
    expect(component.currentVisit).toEqual(mockVisit);
    expect(component.jobCounts).toEqual(mockJobCounts);
  });

  it('should handle error when loading customer data fails', () => {
    callOffServiceSpy.getCustomerInfo.and.returnValue(throwError(() => new Error('Test error')));
    
    component.loadCustomerData();
    
    expect(component.error).toBeTruthy();
    expect(component.loading).toBeFalse();
  });

  it('should start a visit when startVisit is called', () => {
    callOffServiceSpy.startVisit.and.returnValue(of(mockVisit));
    
    component.currentVisit = null;
    component.startVisit();
    
    expect(callOffServiceSpy.startVisit).toHaveBeenCalledWith('1');
    expect(component.currentVisit).toEqual(mockVisit);
  });

  it('should complete a visit when completeVisit is called', () => {
    callOffServiceSpy.completeVisit.and.returnValue(of(true));
    
    component.completeVisit();
    
    expect(callOffServiceSpy.completeVisit).toHaveBeenCalledWith('1');
    expect(component.currentVisit).toBeNull();
  });

  it('should return correct colors for different job statuses', () => {
    expect(component.getJobStatusColor('completed')).toBe('green');
    expect(component.getJobStatusColor('in progress')).toBe('blue');
    expect(component.getJobStatusColor('pending')).toBe('orange');
    expect(component.getJobStatusColor('cancelled')).toBe('red');
    expect(component.getJobStatusColor('unknown')).toBe('gray');
  });

  it('should reload data when refreshData is called', () => {
    // Reset the spies to verify new calls
    callOffServiceSpy.getCustomerInfo.calls.reset();
    callOffServiceSpy.getPlots.calls.reset();
    callOffServiceSpy.getJobs.calls.reset();
    callOffServiceSpy.getCurrentVisit.calls.reset();
    callOffServiceSpy.getJobCounts.calls.reset();
    
    component.refreshData();
    
    expect(callOffServiceSpy.getCustomerInfo).toHaveBeenCalledWith('1');
  });
}); 