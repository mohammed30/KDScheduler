import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { CallOffService } from './call-off.service';
import { 
  Customer, 
  Plot, 
  Color, 
  Job, 
  VisitDetails, 
  AbortReason, 
  AbortVisitRequest 
} from '../models/call-off.models';
import { AppConsts } from '@shared/AppConsts';

describe('CallOffService', () => {
  let service: CallOffService;
  let httpMock: HttpTestingController;
  const apiUrl = AppConsts.remoteServiceBaseUrl + '/api/services/app/CallOff';

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [CallOffService]
    });
    service = TestBed.inject(CallOffService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getCustomerInfo', () => {
    it('should return customer information', () => {
      const mockCustomer: Customer = {
        id: '1',
        name: 'Test Customer',
        address: '123 Test St',
        phone: '123-456-7890',
        email: 'test@example.com',
        contactPerson: 'John Doe'
      };

      service.getCustomerInfo('1').subscribe(customer => {
        expect(customer).toEqual(mockCustomer);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetCustomerInfo?customerId=1`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockCustomer });
    });

    it('should handle error when fetching customer info fails', () => {
      service.getCustomerInfo('999').subscribe({
        next: () => fail('Should have failed with 404 error'),
        error: (error) => {
          expect(error.message).toContain('Failed to load customer information');
        }
      });

      const req = httpMock.expectOne(`${apiUrl}/GetCustomerInfo?customerId=999`);
      req.flush('Not found', { status: 404, statusText: 'Not Found' });
    });
  });

  describe('getPlots', () => {
    it('should return plots for a customer', () => {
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

      service.getPlots('1').subscribe(plots => {
        expect(plots).toEqual(mockPlots);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetPlots?customerId=1`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockPlots });
    });
  });

  describe('getColors', () => {
    it('should return colors', () => {
      const mockColors: Color[] = [
        {
          id: '1',
          name: 'Red',
          backgroundColor: '#ff0000',
          textColor: '#ffffff',
          isDefault: true
        }
      ];

      service.getColors().subscribe(colors => {
        expect(colors).toEqual(mockColors);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetColors`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockColors });
    });
  });

  describe('getJobs', () => {
    it('should return jobs for a customer', () => {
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

      service.getJobs('1').subscribe(jobs => {
        expect(jobs).toEqual(mockJobs);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetJobs?customerId=1`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockJobs });
    });

    it('should include status filter when provided', () => {
      service.getJobs('1', 'Pending').subscribe();

      const req = httpMock.expectOne(`${apiUrl}/GetJobs?customerId=1&status=Pending`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: [] });
    });
  });

  describe('getCurrentVisit', () => {
    it('should return current visit details', () => {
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

      service.getCurrentVisit('1').subscribe(visit => {
        expect(visit).toEqual(mockVisit);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetCurrentVisit?customerId=1`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockVisit });
    });
  });

  describe('startVisit', () => {
    it('should start a new visit', () => {
      const mockVisit: VisitDetails = {
        id: '1',
        customerId: '1',
        date: new Date(),
        status: 'In Progress',
        notes: null,
        createdBy: 'User1',
        createdAt: new Date(),
        updatedAt: new Date(),
        completedAt: null
      };

      service.startVisit('1').subscribe(visit => {
        expect(visit).toEqual(mockVisit);
      });

      const req = httpMock.expectOne(`${apiUrl}/StartVisit`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ customerId: '1' });
      req.flush({ result: mockVisit });
    });
  });

  describe('completeVisit', () => {
    it('should complete a visit', () => {
      service.completeVisit('1').subscribe(result => {
        expect(result).toBeTrue();
      });

      const req = httpMock.expectOne(`${apiUrl}/CompleteVisit`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ visitId: '1' });
      req.flush({ result: true });
    });
  });

  describe('abortVisit', () => {
    it('should abort a visit', () => {
      const request: AbortVisitRequest = {
        visitId: '1',
        reasonId: '2',
        notes: 'Test abort',
        abortedBy: null,
        abortedAt: new Date()
      };

      service.abortVisit(request).subscribe(result => {
        expect(result).toBeTrue();
      });

      const req = httpMock.expectOne(`${apiUrl}/AbortVisit`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(request);
      req.flush({ result: true });
    });
  });

  describe('getAbortReasons', () => {
    it('should return abort reasons', () => {
      const mockReasons: AbortReason[] = [
        {
          id: '1',
          reason: 'Customer not available',
          description: 'Customer was not available at the scheduled time',
          isDefault: true
        }
      ];

      service.getAbortReasons().subscribe(reasons => {
        expect(reasons).toEqual(mockReasons);
      });

      const req = httpMock.expectOne(`${apiUrl}/GetAbortReasons`);
      expect(req.request.method).toBe('GET');
      req.flush({ result: mockReasons });
    });
  });
}); 