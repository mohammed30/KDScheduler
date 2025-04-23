import {
  Component,
  OnInit,
  OnDestroy
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { CallOffService } from '../../services/call-off.service';
import {
  Customer,
  Job,
  VisitDetails
} from '../../models/call-off.models';

@Component({
  selector: 'app-sign-off',
  templateUrl: './sign-off.component.html',
  styleUrls: ['./sign-off.component.scss']
})
export class SignOffComponent implements OnInit, OnDestroy {
  signOffForm: FormGroup;
  loading = true;
  error: string = null;
  submitInProgress = false;
  
  customerInfo: Customer = null;
  currentVisit: VisitDetails = null;
  completedJobs: Job[] = [];
  
  private destroyed$ = new Subject<void>();
  private customerId: string;

  constructor(
    private formBuilder: FormBuilder,
    private callOffService: CallOffService,
    private router: Router
  ) {
    this.initForm();
  }

  ngOnInit(): void {
    // For demo purposes, using a hardcoded customer ID
    // In a real application, this would come from the route params or a service
    this.customerId = '1';
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  loadData(): void {
    this.loading = true;
    this.error = null;

    // Load customer info
    this.callOffService.getCustomerInfo(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (customer) => {
          this.customerInfo = customer;
          this.loadCurrentVisit();
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Failed to load customer information. ' + err.message;
        }
      });
  }

  loadCurrentVisit(): void {
    this.callOffService.getCurrentVisit(this.customerId)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (visit) => {
          this.currentVisit = visit;
          if (visit) {
            this.loadCompletedJobs();
          } else {
            this.loading = false;
          }
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Failed to load visit information. ' + err.message;
        }
      });
  }

  loadCompletedJobs(): void {
    this.callOffService.getJobs(this.customerId, 'completed')
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (jobs) => {
          this.completedJobs = jobs;
          this.loading = false;
        },
        error: (err) => {
          this.loading = false;
          this.error = 'Failed to load completed jobs. ' + err.message;
        }
      });
  }

  private initForm(): void {
    this.signOffForm = this.formBuilder.group({
      customerRepName: ['', Validators.required],
      hasIssues: [false],
      issuesDescription: [''],
      comments: ['']
    });

    // Add conditional validator for issues description
    this.signOffForm.get('hasIssues').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(hasIssues => {
        const issuesDescriptionControl = this.signOffForm.get('issuesDescription');
        if (hasIssues) {
          issuesDescriptionControl.setValidators(Validators.required);
        } else {
          issuesDescriptionControl.clearValidators();
        }
        issuesDescriptionControl.updateValueAndValidity();
      });
  }

  submit(): void {
    if (this.validateForm()) {
      this.submitInProgress = true;
      
      const formData = {
        ...this.signOffForm.value,
        visitId: this.currentVisit.id
      };
      
      this.callOffService.completeVisit(this.currentVisit.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.submitInProgress = false;
            // Navigate back to overview with success message
            this.router.navigate(['/call-off/overview'], { 
              queryParams: { success: 'sign-off-complete' } 
            });
          },
          error: (err) => {
            this.submitInProgress = false;
            this.error = 'Failed to complete visit. ' + err.message;
          }
        });
    }
  }

  validateForm(): boolean {
    this.signOffForm.markAllAsTouched();
    return this.signOffForm.valid;
  }

  cancel(): void {
    this.router.navigate(['/call-off/overview']);
  }
} 