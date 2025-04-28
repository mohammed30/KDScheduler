import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { CallOff } from '../models/call-off.model';

@Injectable({
  providedIn: 'root'
})
export class CallOffService {
  constructor(private http: HttpClient) {}

  getCallOffById(id: string): Observable<CallOff> {
    // This would typically call an API endpoint
    // For now, returning mock data
    return of({
      id,
      title: 'Sample Call Off',
      status: 'In Progress',
      amount: 1250.00,
      site_name: 'Site Name',
      location: {
        id: 'loc123',
        name: 'Site Location',
        address: '123 Main St, City'
      },
      plots: [
        {
          id: 'plot1',
          number: 'P101',
          status: 'In Progress',
          tasks: 3,
          site_name: 'Site Name'
        }
      ]
    });
  }

  abortCallOff(callOffId: string, reason: string): Observable<any> {
    // This would typically call an API endpoint to abort a call-off
    return of({ success: true });
  }

  abortPlot(callOffId: string, plotId: string): Observable<any> {
    // This would typically call an API endpoint to abort a plot
    return of({ success: true });
  }
} 