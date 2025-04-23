import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';

@Component({
  selector: 'app-call-off',
  templateUrl: './call-off.component.html',
  styleUrls: ['./call-off.component.scss']
})
export class CallOffComponent implements OnInit, OnDestroy {
  callOffId: string;
  loading = true;
  error: string = null;
  callOff: any = null;
  
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.callOffId = this.route.snapshot.paramMap.get('id');
    if (this.callOffId) {
      this.loadCallOff();
    } else {
      this.error = 'Call-off ID not found';
      this.loading = false;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCallOff(): void {
    this.loading = true;
    this.error = null;
    
    // this.callOffService.getCallOffById(this.callOffId)
    //   .pipe(takeUntil(this.destroy$))
    //   .subscribe({
    //     next: (callOff) => {
    //       this.callOff = callOff;
    //       this.loading = false;
    //     },
    //     error: (err) => {
    //       this.error = 'Failed to load call-off data. Please try again later.';
    //       console.error('Error loading call-off:', err);
    //       this.loading = false;
    //     }
    //   });
  }

  refreshData(): void {
    this.loadCallOff();
  }

  startVisit(): void {
    // Implement start visit functionality
    console.log('Starting visit for call-off:', this.callOffId);
  }

  completeVisit(): void {
    // Implement complete visit functionality
    console.log('Completing visit for call-off:', this.callOffId);
  }

  abortVisit(): void {
    // Implement abort visit functionality
    console.log('Aborting visit for call-off:', this.callOffId);
  }
} 