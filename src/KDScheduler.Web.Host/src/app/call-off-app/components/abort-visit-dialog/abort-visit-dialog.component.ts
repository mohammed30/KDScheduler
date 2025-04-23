import { Component, Inject, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CallOffService } from '../../services/call-off.service';
import { AbortReason, AbortVisitRequest } from '../../models/call-off.models';

interface DialogData {
  visitId: string;
}

@Component({
  selector: 'app-abort-visit-dialog',
  templateUrl: './abort-visit-dialog.component.html',
  styleUrls: ['./abort-visit-dialog.component.scss']
})
export class AbortVisitDialogComponent implements OnInit, OnDestroy {
  abortForm: FormGroup;
  abortReasons: AbortReason[] = [];
  loading = false;
  error: string = null;
  
  private destroyed$ = new Subject<void>();

  constructor(
    private dialogRef: MatDialogRef<AbortVisitDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private fb: FormBuilder,
    private callOffService: CallOffService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.loadAbortReasons();
  }

  ngOnDestroy(): void {
    this.destroyed$.next();
    this.destroyed$.complete();
  }

  initForm(): void {
    this.abortForm = this.fb.group({
      reasonId: ['', Validators.required],
      notes: ['', Validators.maxLength(500)]
    });
  }

  loadAbortReasons(): void {
    this.loading = true;
    
    this.callOffService.getAbortReasons()
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (reasons) => {
          this.abortReasons = reasons;
          this.loading = false;
          
          // If we have a default reason, select it
          const defaultReason = this.abortReasons.find(r => r.isDefault);
          if (defaultReason) {
            this.abortForm.patchValue({ reasonId: defaultReason.id });
          }
        },
        error: (error) => {
          this.error = 'Failed to load abort reasons';
          this.loading = false;
          console.error(error);
        }
      });
  }

  onSubmit(): void {
    if (this.abortForm.invalid || this.loading) {
      return;
    }
    
    this.loading = true;
    this.error = null;
    
    const request: AbortVisitRequest = {
      visitId: this.data.visitId,
      reasonId: this.abortForm.value.reasonId,
      notes: this.abortForm.value.notes,
      abortedBy: null, // This will be filled in by the server
      abortedAt: new Date()
    };
    
    this.callOffService.abortVisit(request)
      .pipe(takeUntil(this.destroyed$))
      .subscribe({
        next: (result) => {
          this.loading = false;
          if (result) {
            this.dialogRef.close(true);
          } else {
            this.error = 'Failed to abort visit';
          }
        },
        error: (error) => {
          this.error = 'An error occurred while aborting the visit';
          this.loading = false;
          console.error(error);
        }
      });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
} 