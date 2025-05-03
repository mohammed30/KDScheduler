import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewInit,
  Renderer2
} from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { 
  trigger, 
  state, 
  style, 
  transition, 
  animate 
} from '@angular/animations';

import { CallOffService } from '../../services/call-off.service';
import {
  Customer,
  Job,
  VisitDetails,
  EmailContact,
  SignOffFormData
} from '../../models/call-off.models';
import { ConfirmationDialogComponent } from './confirmation-dialog/confirmation-dialog.component';

@Component({
  selector: 'app-sign-off',
  templateUrl: './sign-off.component.html',
  styleUrls: ['./sign-off.component.scss'],
  animations: [
    trigger('fadeInOut', [
      state('void', style({
        opacity: 0,
        height: 0,
        overflow: 'hidden'
      })),
      transition('void <=> *', [
        animate('300ms ease-in-out')
      ])
    ]),
    trigger('slideIn', [
      state('void', style({
        transform: 'translateY(-10px)',
        opacity: 0
      })),
      transition('void => *', [
        animate('200ms ease-out')
      ])
    ])
  ]
})
export class SignOffComponent implements OnInit, OnDestroy, AfterViewInit {
  signOffForm: FormGroup;
  loading = true;
  error: string = null;
  submitInProgress = false;
  
  customerInfo: Customer = null;
  currentVisit: VisitDetails = null;
  completedJobs: Job[] = [];
  
  // Photo evidence
  photoCount = 0;
  
  // Email contacts
  emailContacts: EmailContact[] = [];
  selectedContacts: EmailContact[] = [];
  
  private destroyed$ = new Subject<void>();
  private customerId: string;

  @ViewChild('signatureCanvas') signatureCanvas: ElementRef<HTMLCanvasElement>;
  signatureContext: CanvasRenderingContext2D;
  isDrawing = false;
  signatureEmpty = true;

  constructor(
    private formBuilder: FormBuilder,
    private callOffService: CallOffService,
    private router: Router,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private renderer: Renderer2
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
    // Remove resize event listener when component is destroyed
    window.removeEventListener('resize', this.resizeCanvasHandler.bind(this));
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  initSignaturePad(): void {
    setTimeout(() => {
      if (this.signatureCanvas) {
        // Get the canvas 2d context
        this.signatureContext = this.signatureCanvas.nativeElement.getContext('2d');
        
        // Set canvas dimensions to match the element
        this.resizeCanvas();
        
        // Clear canvas
        this.clearSignature();

        // Add touch device class if on touch device
        if (this.isTouchDevice()) {
          this.renderer.addClass(this.signatureCanvas.nativeElement, 'touch-device');
        }

        // Add resize event listener to adjust canvas when window size changes
        window.addEventListener('resize', this.resizeCanvasHandler.bind(this));
        
        // Add touch event listeners programmatically with passive: false
        const canvas = this.signatureCanvas.nativeElement;
        
        this.renderer.listen(canvas, 'touchstart', (event: TouchEvent) => {
          event.preventDefault();
          this.startDrawing(event);
          return false;
        });
        
        this.renderer.listen(canvas, 'touchmove', (event: TouchEvent) => {
          event.preventDefault();
          this.draw(event);
          return false;
        });
        
        this.renderer.listen(canvas, 'touchend', () => {
          this.endDrawing();
        });
      }
    }, 0);
  }

  isTouchDevice(): boolean {
    return (('ontouchstart' in window) ||
      (navigator.maxTouchPoints > 0));
  }

  // Create bound method to handle resize events
  private resizeCanvasHandler(): void {
    this.resizeCanvas();
  }

  resizeCanvas(): void {
    if (!this.signatureCanvas) return;
    
    const canvas = this.signatureCanvas.nativeElement;
    const dpr = window.devicePixelRatio || 1;
    
    // Get the computed style of the canvas
    const computedStyle = getComputedStyle(canvas);
    const width = parseInt(computedStyle.getPropertyValue('width'), 10);
    const height = parseInt(computedStyle.getPropertyValue('height'), 10);
    
    // Only save existing drawing if we have a valid context and dimensions
    let imageData = null;
    if (this.signatureContext && canvas.width > 0 && canvas.height > 0) {
      try {
        imageData = this.signatureContext.getImageData(0, 0, canvas.width, canvas.height);
      } catch (err) {
        // Ignore errors that might occur due to CORS or empty canvas
        console.log('Could not save canvas data', err);
      }
    }
    
    // Check if canvas dimensions actually changed to avoid unnecessary resets
    const oldWidth = canvas.width;
    const oldHeight = canvas.height;
    
    if (oldWidth === width * dpr && oldHeight === height * dpr) {
      return; // No resize needed
    }
    
    // Set the canvas internal dimensions
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    
    // Reset the context
    this.signatureContext = canvas.getContext('2d');
    
    // Scale the context to ensure correct drawing operations
    this.signatureContext.scale(dpr, dpr);
    
    // Set line properties
    this.signatureContext.lineJoin = 'round';
    this.signatureContext.lineCap = 'round';
    this.signatureContext.lineWidth = 2;
    this.signatureContext.strokeStyle = '#d64545';
    
    // Restore any saved drawing if dimensions are valid
    if (imageData && width > 0 && height > 0) {
      try {
        this.signatureContext.putImageData(imageData, 0, 0);
      } catch (err) {
        console.log('Could not restore canvas data', err);
      }
    }
  }

  // Methods for handling yes/no options
  setNeedsSignOffForm(value: boolean): void {
    this.signOffForm.get('needsSignOffForm').setValue(value);
  }

  setFormObtained(value: boolean): void {
    this.signOffForm.get('formObtained').setValue(value);
  }

  setCanObtainSignature(value: boolean): void {
    this.signOffForm.get('canObtainSignature').setValue(value);
  }

  startDrawing(event: MouseEvent | TouchEvent, options?: { passive: boolean }): void {
    if (event.type.startsWith('mouse')) {
      event.preventDefault();
    }
    
    if (!this.signatureContext) {
      this.initSignaturePad();
      return;
    }
    
    // Ensure the canvas has focus
    if (this.signatureCanvas && document.activeElement !== this.signatureCanvas.nativeElement) {
      this.signatureCanvas.nativeElement.focus();
    }
    
    this.isDrawing = true;
    this.signatureEmpty = false;
    
    const position = this.getPointerPosition(event);
    if (!position) return;
    
    this.signatureContext.beginPath();
    this.signatureContext.moveTo(position.x, position.y);
  }

  draw(event: MouseEvent | TouchEvent, options?: { passive: boolean }): void {
    if (event.type.startsWith('mouse')) {
      event.preventDefault();
    }
    
    if (!this.isDrawing || !this.signatureContext) return;
    
    const position = this.getPointerPosition(event);
    if (!position) return;
    
    this.signatureContext.lineTo(position.x, position.y);
    this.signatureContext.stroke();
  }

  endDrawing(): void {
    this.isDrawing = false;
    if (this.signatureContext) {
      this.signatureContext.closePath();
    }
  }

  getPointerPosition(event: MouseEvent | TouchEvent): { x: number, y: number } | null {
    if (!this.signatureCanvas) return null;
    
    const canvas = this.signatureCanvas.nativeElement;
    const rect = canvas.getBoundingClientRect();
    
    let clientX: number;
    let clientY: number;
    
    if ('touches' in event) {
      // Touch event
      if (event.touches.length === 0 && event.changedTouches.length > 0) {
        // Handle touchend event which has no touches but has changedTouches
        clientX = event.changedTouches[0].clientX;
        clientY = event.changedTouches[0].clientY;
      } else if (event.touches.length > 0) {
        clientX = event.touches[0].clientX;
        clientY = event.touches[0].clientY;
      } else {
        return null;
      }
    } else {
      // Mouse event
      clientX = (event as MouseEvent).clientX;
      clientY = (event as MouseEvent).clientY;
    }
    
    // Convert to coordinates relative to canvas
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
      needsSignOffForm: [null, Validators.required],
      formObtained: [null],
      formNotObtainedReason: [''],
      canObtainSignature: [null],
      customerName: [''],
      signatureNotObtainedReason: [''],
      reportEmail: ['', Validators.email],
      sendReport: [false],
      // New controls for the report section and photo evidence
      photoEvidenceCount: [0, Validators.min(1)]
    });

    // Add conditional validators based on needsSignOffForm
    this.signOffForm.get('needsSignOffForm').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(needsForm => {
        const formObtainedControl = this.signOffForm.get('formObtained');
        
        if (needsForm === true) {
          formObtainedControl.setValidators(Validators.required);
        } else {
          formObtainedControl.clearValidators();
          this.signOffForm.get('formNotObtainedReason').reset();
          this.signOffForm.get('canObtainSignature').reset();
          this.signOffForm.get('customerName').reset();
          this.signOffForm.get('signatureNotObtainedReason').reset();
        }
        
        formObtainedControl.updateValueAndValidity();
      });
      
    // Add conditional validators based on formObtained
    this.signOffForm.get('formObtained').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(formObtained => {
        const canObtainSignatureControl = this.signOffForm.get('canObtainSignature');
        const formNotObtainedReasonControl = this.signOffForm.get('formNotObtainedReason');
        
        if (formObtained === true) {
          canObtainSignatureControl.setValidators(Validators.required);
          formNotObtainedReasonControl.clearValidators();
          formNotObtainedReasonControl.reset();
        } else if (formObtained === false) {
          canObtainSignatureControl.clearValidators();
          canObtainSignatureControl.reset();
          formNotObtainedReasonControl.setValidators(Validators.required);
        } else {
          canObtainSignatureControl.clearValidators();
          formNotObtainedReasonControl.clearValidators();
        }
        
        canObtainSignatureControl.updateValueAndValidity();
        formNotObtainedReasonControl.updateValueAndValidity();
      });

    // Add conditional validators based on canObtainSignature
    this.signOffForm.get('canObtainSignature').valueChanges
      .pipe(takeUntil(this.destroyed$))
      .subscribe(canObtainSignature => {
        const customerNameControl = this.signOffForm.get('customerName');
        const signatureNotObtainedReasonControl = this.signOffForm.get('signatureNotObtainedReason');
        
        if (canObtainSignature === true) {
          customerNameControl.setValidators(Validators.required);
          signatureNotObtainedReasonControl.clearValidators();
          signatureNotObtainedReasonControl.reset();
        } else if (canObtainSignature === false) {
          customerNameControl.clearValidators();
          customerNameControl.reset();
          signatureNotObtainedReasonControl.setValidators(Validators.required);
        } else {
          customerNameControl.clearValidators();
          signatureNotObtainedReasonControl.clearValidators();
        }
        
        customerNameControl.updateValueAndValidity();
        signatureNotObtainedReasonControl.updateValueAndValidity();
      });
  }

  addPhotoEvidence(): void {
    // Simulate adding photos
    this.photoCount++;
    this.signOffForm.get('photoEvidenceCount').setValue(this.photoCount);
  }

  addEmailContact(email: string): void {
    if (!email || !this.isValidEmail(email)) {
      this.showSnackbar('Please enter a valid email address');
      return;
    }
    
    const newContact: EmailContact = {
      id: Date.now().toString(),
      name: email.split('@')[0], // Simple name extraction
      email: email
    };
    
    this.selectedContacts.push(newContact);
    this.signOffForm.get('reportEmail').reset();
  }

  removeEmailContact(id: string): void {
    const index = this.selectedContacts.findIndex(contact => contact.id === id);
    if (index !== -1) {
      this.selectedContacts.splice(index, 1);
    }
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailRegex.test(email);
  }

  showSelectContactsDialog(): void {
    // This would open a dialog to select from available contacts
    // For now, we'll just add a demo contact
    const demoContact: EmailContact = {
      id: 'demo-' + Date.now(),
      name: 'Demo Contact',
      email: 'demo@example.com'
    };
    
    this.selectedContacts.push(demoContact);
  }

  showConfirmationDialog(): void {
    if (!this.validateForm()) {
      return;
    }
    
    // Check for signature if needed
    if (this.signOffForm.get('needsSignOffForm').value === true &&
        this.signOffForm.get('formObtained').value === true &&
        this.signOffForm.get('canObtainSignature').value === true && 
        this.signatureEmpty) {
      this.showSnackbar('Signature required');
      return;
    }
    
    // Check for photo evidence
    if (this.photoCount === 0) {
      this.showSnackbar('Attach sign-off evidence');
      return;
    }
    
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '350px',
      panelClass: 'confirmation-dialog'
    });
    
    dialogRef.afterClosed()
      .pipe(takeUntil(this.destroyed$))
      .subscribe(result => {
        if (result) {
          this.submit();
        }
      });
  }

  showSnackbar(message: string): void {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      horizontalPosition: 'center',
      verticalPosition: 'bottom'
    });
  }

  submit(): void {
    if (!this.validateForm()) {
      return;
    }
    
    // Check for signature if needed
    if (this.signOffForm.get('needsSignOffForm').value === true &&
        this.signOffForm.get('formObtained').value === true &&
        this.signOffForm.get('canObtainSignature').value === true && 
        this.signatureEmpty) {
      this.showSnackbar('Please sign before submitting');
      return;
    }
    
    // Check for photo evidence if sign-off form is needed
    if (this.signOffForm.get('needsSignOffForm').value === true && 
        this.photoCount === 0) {
      this.showSnackbar('Please add at least one photo for evidence');
      return;
    }
    
    this.submitInProgress = true;
    
    const formData: SignOffFormData = {
      ...this.signOffForm.value,
      visitId: this.currentVisit ? this.currentVisit.id : null,
      signatureImage: this.getSignatureData(),
      selectedContacts: this.selectedContacts,
      photoCount: this.photoCount
    };
    
    // If you have an active visit, complete it
    if (this.currentVisit) {
      this.callOffService.completeVisit(this.currentVisit.id)
        .pipe(takeUntil(this.destroyed$))
        .subscribe({
          next: () => {
            this.submitInProgress = false;
            this.showSnackbar('Job completed successfully');
            // Navigate back to overview with success message
            this.router.navigate(['/call-off/overview'], { 
              queryParams: { success: 'sign-off-complete' } 
            });
          },
          error: (err) => {
            this.submitInProgress = false;
            this.error = 'Failed to complete visit. ' + err.message;
            this.showSnackbar('Failed to complete job');
          }
        });
    } else {
      // Demo mode, just navigate back
      setTimeout(() => {
        this.submitInProgress = false;
        this.showSnackbar('Job completed successfully');
        this.router.navigate(['/call-off/overview'], { 
          queryParams: { success: 'sign-off-complete' } 
        });
      }, 1500);
    }
  }

  validateForm(): boolean {
    this.signOffForm.markAllAsTouched();
    
    // First check if the basic required field is answered
    if (this.signOffForm.get('needsSignOffForm').invalid) {
      this.showSnackbar('Please answer if you need a sign-off form');
      return false;
    }
    
    // If user doesn't need sign-off form, no further validation needed
    if (this.signOffForm.get('needsSignOffForm').value === false) {
      return true;
    }
    
    // Check form obtained question
    if (this.signOffForm.get('formObtained').invalid) {
      this.showSnackbar('Please answer if the form has been obtained');
      return false;
    }
    
    // If form not obtained, check reason
    if (this.signOffForm.get('formObtained').value === false) {
      if (this.signOffForm.get('formNotObtainedReason').invalid) {
        this.showSnackbar('Please explain why the form could not be obtained');
        return false;
      }
      // No need to check signature fields if form was not obtained
      return true;
    }
    
    // Check signature question
    if (this.signOffForm.get('canObtainSignature').invalid) {
      this.showSnackbar('Please answer if customer signature can be obtained');
      return false;
    }
    
    // If signature can be obtained
    if (this.signOffForm.get('canObtainSignature').value === true) {
      if (this.signOffForm.get('customerName').invalid) {
        this.showSnackbar('Please enter customer name');
        return false;
      }
    } else if (this.signOffForm.get('canObtainSignature').value === false) {
      // If signature cannot be obtained
      if (this.signOffForm.get('signatureNotObtainedReason').invalid) {
        this.showSnackbar('Please explain why signature cannot be obtained');
        return false;
      }
    }
    
    // Check email if provided but invalid
    if (this.signOffForm.get('reportEmail').dirty && 
        this.signOffForm.get('reportEmail').invalid) {
      this.showSnackbar('Please enter a valid email address');
      return false;
    }
    
    // Check photo evidence only if form is needed
    if (this.signOffForm.get('needsSignOffForm').value === true && 
        this.photoCount === 0) {
      this.showSnackbar('Please add at least one photo for evidence');
      return false;
    }
    
    return true;
  }

  cancel(): void {
    this.router.navigate(['/call-off/overview']);
  }

  clearSignature(): void {
    if (!this.signatureContext || !this.signatureCanvas) return;
    
    const canvas = this.signatureCanvas.nativeElement;
    this.signatureContext.clearRect(0, 0, canvas.width, canvas.height);
    this.signatureEmpty = true;
    
    // Reset context properties after clearing
    const dpr = window.devicePixelRatio || 1;
    this.signatureContext.lineJoin = 'round';
    this.signatureContext.lineCap = 'round';
    this.signatureContext.lineWidth = 2;
    this.signatureContext.strokeStyle = '#d64545';
  }
  
  getSignatureData(): string | undefined {
    if (this.signatureEmpty || !this.signatureCanvas) {
      return undefined;
    }
    try {
      return this.signatureCanvas.nativeElement.toDataURL('image/png');
    } catch (error) {
      console.error('Error getting signature data:', error);
      return undefined;
    }
  }
} 