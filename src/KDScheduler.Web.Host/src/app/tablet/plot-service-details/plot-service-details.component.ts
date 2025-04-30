import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TabletServiceProxy } from '../services/tablet.service';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Injector } from '@angular/core';

interface ServiceData {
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
  selector: 'app-plot-service-details',
  templateUrl: './plot-service-details.component.html',
  styleUrls: ['./plot-service-details.component.scss'],
  providers: [TabletServiceProxy]
})
export class PlotServiceDetailsComponent extends AppComponentBase implements OnInit {
  plotId: string;
  siteId: string;
  callOffId: string;
  serviceId: string;
  serviceName: string = '';
  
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
  serviceData: ServiceData;
  serviceColor: any = null;

  constructor(
    injector: Injector,
    private route: ActivatedRoute,
    private router: Router,
    private tabletService: TabletServiceProxy
  ) {
    super(injector);
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(params => {
      this.plotId = params.get('plotId');
      this.siteId = params.get('siteId');
      this.callOffId = params.get('callOffId') || '';
      this.serviceId = params.get('serviceId') || '';
      
      // Handle service name if present (from plot details navigation)
      this.serviceName = params.get('serviceName') || '';
      if (this.serviceName) {
        console.log('Loading specific service:', this.serviceName);
      }
      
      if (this.plotId) {
        this.isLoading = true;
        this.GetPlotDetails(this.plotId);
      } else {
        this.errorMessage = 'Missing plot information';
        this.isLoading = false;
      }
    });
  }

  GetPlotDetails(plotId: string) {
    this.tabletService
      .GetPlotDetails(plotId)
      .pipe()
      .subscribe({
        next: (response) => {
          if (response?.body?.result?.items?.length > 0) {
            this.GetPlotData = response.body.result.items[0];
            console.log('Plot data loaded:', this.GetPlotData);
            this.findSelectedService();
          } else {
            this.errorMessage = 'No plot data found';
            this.isLoading = false;
          }
        },
        error: (err) => {
          console.error('Error fetching plot details:', err);
          this.errorMessage = 'Failed to load plot details';
          this.isLoading = false;
        }
      });
  }

  findSelectedService(): void {
    if (!this.GetPlotData || !this.GetPlotData.services) {
      this.errorMessage = 'No services data available';
      this.isLoading = false;
      return;
    }

    // Try to find the service by name or ID
    let foundService;

    if (this.serviceName) {
      // Find by service name (converted to lowercase for case-insensitive comparison)
      const normalizedServiceName = this.serviceName.toLowerCase().replace(/-/g, ' ');
      foundService = this.GetPlotData.services.find(s => 
        s.service_name.trim().toLowerCase() === normalizedServiceName);
    } else if (this.serviceId) {
      // Find by service ID
      foundService = this.GetPlotData.services.find(s => s.id.toString() === this.serviceId);
    }

    if (!foundService) {
      this.errorMessage = 'Service not found';
      this.isLoading = false;
      return;
    }

    // Convert status from numeric value to our enum string
    let statusStr: 'NOT_STARTED' | 'NOT_COMPLETE' | 'PART_COMPLETED' | 'COMPLETED' = 'NOT_STARTED';
    
    switch (foundService.status) {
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

    // Look up the color for this service if available
    this.serviceColor = this.GetPlotData.colours?.find(
      c => c.service_name.trim() === foundService.service_name.trim()
    );

    // Map service data to our UI format
    this.serviceData = {
      id: foundService.id,
      name: foundService.service_name.trim(),
      metres: foundService.qty ? foundService.qty.toString() : 'N/A',
      photoEvidence: 0, // Default as this isn't in the API data
      notes: 'No', // Default as this isn't in the API data
      status: statusStr,
      qty: foundService.qty,
      unit_cost: foundService.unit_cost,
      price: foundService.price,
      color: this.serviceColor?.colourName?.trim() || 'N/A'
    };

    this.currentStatus = statusStr;
    this.photoCount = 0; // Default since we don't have this data
    this.isLoading = false;
  }

  getColorBackground(rgb: string): string {
    if (!rgb) return '#cccccc';
    
    // If RGB is a number, convert it to a hex string
    if (!isNaN(Number(rgb))) {
      const num = Number(rgb);
      return `#${num.toString(16).padStart(6, '0')}`;
    }
    
    // If RGB is already in #RRGGBB format, return it
    if (rgb.startsWith('#')) return rgb;
    
    // Default fallback color
    return '#cccccc';
  }
  
  isLightColor(rgb: string): boolean {
    if (!rgb) return true;
    
    let r: number, g: number, b: number;
    
    // Handle numeric RGB value
    if (!isNaN(Number(rgb))) {
      const num = Number(rgb);
      r = (num >> 16) & 255;
      g = (num >> 8) & 255;
      b = num & 255;
    } 
    // Handle hex string
    else if (rgb.startsWith('#')) {
      const hex = rgb.substring(1);
      r = parseInt(hex.substr(0, 2), 16);
      g = parseInt(hex.substr(2, 2), 16);
      b = parseInt(hex.substr(4, 2), 16);
    } 
    // Default values
    else {
      return true;
    }
    
    // Calculate perceived brightness
    // Formula: (R * 0.299 + G * 0.587 + B * 0.114) > 186
    return (r * 0.299 + g * 0.587 + b * 0.114) > 186;
  }

  openColorSelection(): void {
    // In a real implementation, this would open a color picker dialog
    this.notify.info('Color selection feature will be implemented in a future update.');
  }

  setStatus(status: string): void {
    this.currentStatus = status;
    this.serviceData.status = status as any;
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
      serviceId: this.serviceData.id,
      serviceType: this.serviceData.name,
      status: this.currentStatus,
      notes: this.notes,
      photoCount: this.photoCount,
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
    this.goBack();
  }

  goBack(): void {
    // If we came from plot details (have callOffId and plotId), go back to plot details
    if (this.callOffId && this.plotId) {
      this.router.navigate(['/tablet/call-offs', this.callOffId, 'plots', this.plotId]);
    } else if (this.siteId) {
      // Otherwise, go back to call-off details
      this.router.navigate(['/tablet/call-offs', this.siteId]);
    } else {
      // Fallback
      this.router.navigate(['/tablet/main']);
    }
  }
} 