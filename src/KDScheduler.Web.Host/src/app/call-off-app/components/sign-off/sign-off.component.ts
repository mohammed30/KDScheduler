import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef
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

  @ViewChild('signatureCanvas') signatureCanvas: ElementRef<HTMLCanvasElement>;
  signatureContext: CanvasRenderingContext2D;
  isDrawing = false;
  signatureEmpty = true;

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
    this.loading = false;
    // this.loadData();
  }

  ngAfterViewInit(): void {
    this.initSignaturePad();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  initSignaturePad(): void {
    if (this.signatureCanvas) {
      // Get the canvas 2d context
      this.signatureContext = this.signatureCanvas.nativeElement.getContext('2d');
      
      // Set canvas dimensions to match the element
      this.resizeCanvas();
      
      // Clear canvas
      this.clearSignature();
    }
  }

  resizeCanvas(): void {
    const canvas = this.signatureCanvas.nativeElement;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvas.offsetWidth * dpr;
    canvas.height = canvas.offsetHeight * dpr;
    
    // Scale context to match device pixel ratio
    this.signatureContext.scale(dpr, dpr);
    
    // Set line properties
    this.signatureContext.lineJoin = 'round';
    this.signatureContext.lineCap = 'round';
    this.signatureContext.lineWidth = 2;
    this.signatureContext.strokeStyle = 'black';
  }

  startDrawing(event: MouseEvent | TouchEvent): void {
    this.isDrawing = true;
    this.signatureEmpty = false;
    const position = this.getPointerPosition(event);
    
    this.signatureContext.beginPath();
    this.signatureContext.moveTo(position.x, position.y);
    
    // Prevent scrolling on touch devices
    if (event.type.includes('touch')) {
      event.preventDefault();
    }
  }

  draw(event: MouseEvent | TouchEvent): void {
    if (!this.isDrawing) return;
    
    const position = this.getPointerPosition(event);
    this.signatureContext.lineTo(position.x, position.y);
    this.signatureContext.stroke();
    
    // Prevent scrolling on touch devices
    if (event.type.includes('touch')) {
      event.preventDefault();
    }
  }

  endDrawing(): void {
    this.isDrawing = false;
    this.signatureContext.closePath();
  }

  getPointerPosition(event: MouseEvent | TouchEvent): { x: number, y: number } {
    const canvas = this.signatureCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    
    if (event instanceof MouseEvent) {
      clientX = event.clientX;
      clientY = event.clientY;
    } else {
      // TouchEvent
      const touch = (event as TouchEvent).touches[0] || (event as TouchEvent).changedTouches[0];
      clientX = touch.clientX;
      clientY = touch.clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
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
      if (this.signatureEmpty) {
        this.error = 'Please sign before submitting';
        return;
      }
      
      this.submitInProgress = true;
      
      const formData = {
        ...this.signOffForm.value,
        visitId: this.currentVisit ? this.currentVisit.id : null
      };
      
      const signatureData = this.getSignatureData();
      // Attach signatureData to your form submission payload
      
      // If you have an active visit, complete it
      if (this.currentVisit) {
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
      } else {
        // Demo mode, just navigate back
        this.submitInProgress = false;
        this.router.navigate(['/call-off/overview'], { 
          queryParams: { success: 'sign-off-complete' } 
        });
      }
    }
  }

  validateForm(): boolean {
    this.signOffForm.markAllAsTouched();
    return this.signOffForm.valid;
  }

  cancel(): void {
    this.router.navigate(['/call-off/overview']);
  }

  clearSignature(): void {
    if (this.signatureContext) {
      this.signatureContext.clearRect(
        0, 
        0, 
        this.signatureCanvas.nativeElement.width, 
        this.signatureCanvas.nativeElement.height
      );
      this.signatureEmpty = true;
    }
  }
  
  onAddExtra(): void {
    if (this.currentVisit) {
      this.router.navigate(['/call-off/extras', this.currentVisit.id]);
    } else {
      this.router.navigate(['/call-off/extras']);
    }
  }
  
  getSignatureData(): string | undefined {
    if (this.signatureEmpty || !this.signatureCanvas) {
      return undefined;
    }
    return this.signatureCanvas.nativeElement.toDataURL();
  }
} 