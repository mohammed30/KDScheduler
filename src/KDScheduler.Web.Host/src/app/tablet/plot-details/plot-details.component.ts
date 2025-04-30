import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TabletServiceProxy } from '../services/tablet.service';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Injector } from '@angular/core';
import { MatTableDataSource } from '@node_modules/@angular/material/table';

interface ServiceItem {
  id: number;
  name: string;
  metres: string;
  photoEvidence: number;
  notes: string;
  status: 'NOT_STARTED' | 'NOT_COMPLETE' | 'PART_COMPLETED' | 'COMPLETED';
  qty?: number;
  unit_cost?: number;
  price?: number;
  color?: string;
}

interface PlotData {
  id: number;
  siteid: number;
  plot_ref: string;
  plot_status: number;
  site_name: string;
  company: string;
  colours: Array<{
    id: number;
    service_name: string;
    colourName: string;
    rgb: string;
  }>;
  services: Array<{
    id: number;
    service_name: string;
    status: number;
    qty: number;
    unit_cost: number;
    price: number;
  }>;
}

@Component({
  selector: 'app-plot-details',
  templateUrl: './plot-details.component.html',
  styleUrls: ['./plot-details.component.scss'],
  providers: [TabletServiceProxy]
})
export class PlotDetailsComponent extends AppComponentBase implements OnInit {
  plotId: string;
  siteId: string;
  callOffId: string;
  serviceId: string;
  
  plot: any = null;
  dimensions: string = '34.40-80M';
  selectedColors: string[] = ['Brown', 'EVT Ivory'];
  selectedColorIndex: number = -1;
  currentStatus: string = 'NOT_STARTED';
  notes: string = '';
  photoCount: number = 0;
  
  isLoading = true;
  errorMessage = '';
  availableColors: string[] = [
    'Brown', 'White', 'Black', 'EVT Ivory', 'Cream', 'Light Grey', 'Dark Grey'
  ];
  GetPlotData: PlotData;
  
  services: ServiceItem[] = [];

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    private router: Router,
    private tabletService: TabletServiceProxy
  ) {
    super(injector);
    this.plotId = '';
    this.callOffId = '';
    this.siteId = '';
    this.serviceId = '';
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      this.plotId = params['plotId'];
      this.callOffId = params['callOffId'];
      
      console.log('Received plotId:', this.plotId);
      console.log('Received callOffId:', this.callOffId);
      
      if (this.plotId) {
        this.GetPlotDetails(this.plotId);
      } else {
        this.errorMessage = 'Missing plot ID';
        this.isLoading = false;
      }
    });
  }

  GetPlotDetails(plotId: string) {
    this.isLoading = true;
    this.tabletService
      .GetPlotDetails(plotId)
      .pipe()
      .subscribe({
        next: (response) => {
          if (response?.body?.result?.items?.length > 0) {
            this.GetPlotData = response.body.result.items[0];
            console.log('Plot data loaded:', this.GetPlotData);
            this.mapServicesToUI();
          } else {
            this.errorMessage = 'No plot data found';
          }
          this.isLoading = false;
        },
        error: (err) => {
          console.error('Error fetching plot details:', err);
          this.errorMessage = 'Failed to load plot details';
          this.isLoading = false;
        }
      });
  }

  mapServicesToUI(): void {
    if (!this.GetPlotData || !this.GetPlotData.services) {
      return;
    }

    this.services = [];

    // Map services from the API response to our UI format
    this.GetPlotData.services.forEach(service => {
      // Look up the color for this service if available
      const colorInfo = this.GetPlotData.colours?.find(
        c => c.service_name.trim() === service.service_name.trim()
      );

      // Convert status from numeric value to our enum string
      let statusStr: 'NOT_STARTED' | 'NOT_COMPLETE' | 'PART_COMPLETED' | 'COMPLETED' = 'NOT_STARTED';
      
      switch (service.status) {
        case 0:
          statusStr = 'NOT_STARTED';
          break;
        case 1:
          statusStr = 'NOT_COMPLETE';
          break;
        case 2:
          statusStr = 'PART_COMPLETED';
          break;
        case 3:
          statusStr = 'COMPLETED';
          break;
      }

      this.services.push({
        id: service.id,
        name: service.service_name.trim(),
        metres: service.qty ? service.qty.toString() : 'N/A',
        photoEvidence: 0, // Default as this isn't in the API data
        notes: 'No', // Default as this isn't in the API data
        status: statusStr,
        qty: service.qty,
        unit_cost: service.unit_cost,
        price: service.price,
        color: colorInfo?.colourName?.trim() || 'N/A'
      });
    });

    // Sort services by name for consistency
    this.services.sort((a, b) => a.name.localeCompare(b.name));
  }

  extractServiceDetails(plotData: any): void {
    // This method is now replaced by mapServicesToUI
    console.log('Method deprecated, using mapServicesToUI instead');
  }

  loadMockData(): void {
    // Load mock data for demonstration
    this.currentStatus = 'NOT_STARTED';
    this.notes = '';
    this.dimensions = '34.40-80M';
    this.selectedColors = ['Brown', 'EVT Ivory'];
    this.photoCount = 0;
  }

  selectColor(index: number): void {
    this.selectedColorIndex = index;
  }

  openColorSelection(index: number): void {
    this.selectedColorIndex = index;
    // In a real implementation, this would open a color picker dialog
    // For now, we'll just cycle through available colors
    const currentIndex = this.availableColors.indexOf(this.selectedColors[index]);
    const nextIndex = (currentIndex + 1) % this.availableColors.length;
    this.selectedColors[index] = this.availableColors[nextIndex];
  }

  setStatus(status: string): void {
    this.currentStatus = status;
  }

  openPhotoEvidence(): void {
    // This would open a photo evidence dialog/screen
    this.notify.info('Photo evidence feature will be implemented in a future update.');
  }

  saveDetails(): void {
    this.isLoading = true;
    
    // Prepare data to save
    const serviceData = {
      plotId: this.plotId,
      siteId: this.siteId,
      callOffId: this.callOffId,
      services: this.services.map(s => ({
        id: s.id,
        status: s.status
      })),
      updatedAt: new Date().toISOString()
    };
    
    // In a real implementation, this would call an API to save the data
    setTimeout(() => {
      this.isLoading = false;
      this.notify.success('Service details saved successfully');
      this.goBack();
    }, 1000);
  }

  cancel(): void {
    // Navigate back to the call-off without saving changes
    this.router.navigate(['/tablet/call-offs', this.callOffId]);
  }

  goBack(): void {
    this.router.navigate(['/tablet/call-offs', this.callOffId]);
  }

  openServiceDetails(serviceName: string): void {
    this.router.navigate([
      '/tablet/call-offs', 
      this.callOffId, 
      'plots', 
      this.plotId, 
      'services', 
      serviceName.toLowerCase().replace(/\s+/g, '-')
    ]);
  }

  getStatusDisplayText(status: string): string {
    switch (status) {
      case 'NOT_STARTED':
        return 'Not Started';
      case 'NOT_COMPLETE':
        return 'Not Complete';
      case 'PART_COMPLETED':
        return 'Part Completed';
      case 'COMPLETED':
        return 'Completed';
      default:
        return 'Unknown';
    }
  }
} 