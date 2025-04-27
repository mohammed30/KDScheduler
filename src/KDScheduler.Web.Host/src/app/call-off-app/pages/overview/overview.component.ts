import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { finalize } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { CallOffService } from '../../services/call-off.service';
import { Customer, Plot, Color, Job } from '../../models/call-off.models';
import { AbortVisitModalComponent } from '../../components/abort-visit-modal/abort-visit-modal.component';
import { AbortVisitRequest } from '../../models/call-off.models';

@Component({
  selector: 'app-overview',
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.scss']
})
export class OverviewComponent implements OnInit, OnDestroy {
navigateToOtherJobs() {
throw new Error('Method not implemented.');
}
getPlotStatusText(arg0: any) {
throw new Error('Method not implemented.');
}
navigateToPlotDetails(_t33: any) {
throw new Error('Method not implemented.');
}
  loading = true;
  customerName = '';
  customerAddress = '';
  customerPhone = '';
  colors: Color[] = [];
  selectedColor: Color | null = null;
  plots: Plot[] = [];
  otherJobsCount = 0;
  private subscriptions = new Subscription();
colorOptions: any;

  constructor(
    private callOffService: CallOffService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  loadData(): void {
    this.loading = true;
    
    const customerId = '1'; // Replace with actual ID from routing or state
    
    const customerSub = this.callOffService.getCustomerInfo(customerId)
      .pipe(finalize(() => {
        const colorsSub = this.callOffService.getColors()
          .pipe(finalize(() => {
            const plotsSub = this.callOffService.getPlots(customerId)
              .pipe(finalize(() => {
                this.loading = false;
              }))
              .subscribe(plots => this.plots = plots);
            this.subscriptions.add(plotsSub);
          }))
          .subscribe(colors => this.colors = colors);
        this.subscriptions.add(colorsSub);
      }))
      .subscribe(customer => {
        this.customerName = customer.name;
        this.customerAddress = customer.address;
        this.customerPhone = customer.phone;
      });
    
    this.subscriptions.add(customerSub);
  }

  selectColor(color: Color): void {
    this.selectedColor = color;
  }

  getStatusClass(plot: Plot): string {
    switch (plot.status) {
      case 'complete':
        return 'status-complete';
      case 'in-progress':
        return 'status-in-progress';
      case 'pending':
        return 'status-pending';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }

  selectPlot(plot: Plot): void {
    this.router.navigate(['/call-off/tasks']);
  }

  deletePlot(event: Event, plotId: string): void {
    event.stopPropagation();
    this.callOffService.deletePlot(plotId).subscribe(() => {
      this.plots = this.plots.filter(plot => plot.id !== plotId);
    });
  }

  viewAllJobs(): void {
    this.router.navigate(['/call-off/jobs']);
  }

  abortVisit(): void {
    const dialogRef = this.dialog.open(AbortVisitModalComponent, {
      width: '400px',
      data: { customerName: this.customerName }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const request: AbortVisitRequest = {
          visitId: '1', // Replace with actual visit ID
          reasonId: result, // Changed from 'reason' to 'reasonId'
          notes: '',
          abortedBy: 'current-user', // Add missing property
          abortedAt: new Date() // Add missing property
        };
        
        this.callOffService.abortVisit(request).subscribe(() => {
          this.router.navigate(['/']);
        });
      }
    });
  }

  proceedToNextStep(): void {
    if (!this.selectedColor) {
      // Show error or warning about needing to select a color
      return;
    }

    this.router.navigate(['/call-off/schedule']);
  }
} 