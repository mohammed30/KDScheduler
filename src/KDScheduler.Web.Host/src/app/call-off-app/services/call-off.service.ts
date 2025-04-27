import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, delay, map } from 'rxjs/operators';
import { 
  Customer, 
  Plot, 
  Color,
  Job,
  Task,
  VisitDetails,
  AbortReason,
  AbortVisitRequest
} from '../models/call-off.models';

@Injectable({
  providedIn: 'root'
})
export class CallOffService {
  private apiEndpoint = '/api/services/app/CallOff';

  constructor(private http: HttpClient) {}

  // Customer methods
  getCustomerInfo(customerId: string): Observable<Customer> {
    return this.http.get<{ result: Customer }>(`${this.apiEndpoint}/GetCustomerInfo`, {
      params: { customerId }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching customer info:', error);
        return throwError(() => new Error('Failed to load customer information'));
      })
    );
  }

  // New method to get customer info by call reference
  getCustomerInfoByCallRef(callref: string): Observable<Customer> {
    return this.http.get<{ result: Customer }>(`${this.apiEndpoint}/GetCustomerInfoByCallRef`, {
      params: { callref }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching customer info by call ref:', error);
        return throwError(() => new Error('Failed to load customer information using call reference'));
      })
    );
  }

  // Plot methods
  getPlots(customerId: string): Observable<Plot[]> {
    return this.http.get<{ result: Plot[] }>(`${this.apiEndpoint}/GetPlots`, {
      params: { customerId }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching plots:', error);
        return throwError(() => new Error('Failed to load plots'));
      })
    );
  }

  // New method to get plots by call reference
  getPlotsByCallRef(callref: string): Observable<Plot[]> {
    return this.http.get<{ result: Plot[] }>(`${this.apiEndpoint}/GetPlotsByCallRef`, {
      params: { callref }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching plots by call ref:', error);
        return throwError(() => new Error('Failed to load plots using call reference'));
      })
    );
  }

  savePlot(plot: Plot): Observable<Plot> {
    return this.http.post<{ result: Plot }>(`${this.apiEndpoint}/SavePlot`, plot).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error saving plot:', error);
        return throwError(() => new Error('Failed to save plot'));
      })
    );
  }

  deletePlot(plotId: string): Observable<boolean> {
    return this.http.delete<{ result: boolean }>(`${this.apiEndpoint}/DeletePlot`, {
      params: { plotId }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error deleting plot:', error);
        return throwError(() => new Error('Failed to delete plot'));
      })
    );
  }

  // Color methods
  getColors(): Observable<Color[]> {
    return this.http.get<{ result: Color[] }>(`${this.apiEndpoint}/GetColors`).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching colors:', error);
        return throwError(() => new Error('Failed to load colors'));
      })
    );
  }

  // Job methods
  getJobs(customerId: string, status?: string): Observable<Job[]> {
    const params: any = { customerId };
    if (status) {
      params.status = status;
    }

    return this.http.get<{ result: Job[] }>(`${this.apiEndpoint}/GetJobs`, {
      params
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching jobs:', error);
        return throwError(() => new Error('Failed to load jobs'));
      })
    );
  }

  getJobCounts(customerId: string): Observable<{ [key: string]: number }> {
    return this.http.get<{ result: { [key: string]: number } }>(`${this.apiEndpoint}/GetJobCounts`, {
      params: { customerId }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching job counts:', error);
        return throwError(() => new Error('Failed to load job counts'));
      })
    );
  }

  // Visit methods
  getCurrentVisit(customerId: string): Observable<VisitDetails> {
    return this.http.get<{ result: VisitDetails }>(`${this.apiEndpoint}/GetCurrentVisit`, {
      params: { customerId }
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching current visit:', error);
        return throwError(() => new Error('Failed to load current visit'));
      })
    );
  }

  startVisit(customerId: string): Observable<VisitDetails> {
    return this.http.post<{ result: VisitDetails }>(`${this.apiEndpoint}/StartVisit`, { 
      customerId 
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error starting visit:', error);
        return throwError(() => new Error('Failed to start visit'));
      })
    );
  }

  completeVisit(visitId: string): Observable<boolean> {
    return this.http.post<{ result: boolean }>(`${this.apiEndpoint}/CompleteVisit`, { 
      visitId 
    }).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error completing visit:', error);
        return throwError(() => new Error('Failed to complete visit'));
      })
    );
  }

  abortVisit(request: AbortVisitRequest): Observable<boolean> {
    return this.http.post<{ result: boolean }>(`${this.apiEndpoint}/AbortVisit`, request).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error aborting visit:', error);
        return throwError(() => new Error('Failed to abort visit'));
      })
    );
  }

  getAbortReasons(): Observable<AbortReason[]> {
    return this.http.get<{ result: AbortReason[] }>(`${this.apiEndpoint}/GetAbortReasons`).pipe(
      map(response => response.result),
      catchError(error => {
        console.error('Error fetching abort reasons:', error);
        return throwError(() => new Error('Failed to load abort reasons'));
      })
    );
  }
} 