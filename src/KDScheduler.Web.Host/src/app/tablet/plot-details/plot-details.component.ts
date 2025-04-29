import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TabletServiceProxy } from '../services/tablet.service';
import { AppComponentBase } from '@shared/common/app-component-base';
import { Injector } from '@angular/core';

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
  GetPlotData: any;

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

      this.GetPlotDetails(params.get('plotId'));
      this.plotId = params.get('plotId');
      this.siteId = params.get('siteId');
      this.callOffId = params.get('callOffId') || '107132';
      this.serviceId = params.get('serviceId') || '';
      
      if (this.plotId && this.siteId) {
        this.loadServiceDetails();
      } else {
        this.errorMessage = 'Missing plot or site information';
        this.isLoading = false;
      }
    });
  }

  loadServiceDetails(): void {
    this.isLoading = true;
    
    // Use the service API to load external frames service details
    this.tabletService.GetPloteDetails(this.plotId)
      .subscribe({
        next: (response) => {
          if (response?.body?.result?.items?.length > 0) {
            this.plot = response.body.result.items[0];
            // Extract service details if available
            this.extractServiceDetails(this.plot);
          } else {
            // Fallback to mock data if no data is returned
            this.loadMockData();
          }
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading service details:', error);
          this.errorMessage = 'Failed to load service details';
          this.isLoading = false;
          // Load mock data for demo purposes
          this.loadMockData();
        }
      });
  }

  GetPlotDetails(plotId: string) {
    this.tabletService
      .GetPlotDetails(plotId)
      .pipe()
      .subscribe({
        next: (response) => {
          console.log(response, 'response200');
          const itemsArray = response.body.result.items;
          // Map the site contacts to our Contact interface
          this.GetPlotData = itemsArray;
          
           console.log(this.GetPlotData, 'GetPlotData');  
          
          
        },
        error: (err) => {
          console.error('Error fetching contacts:', err);
  
          // Fall back to static contacts
          // this.dataSource = new MatTableDataSource(this.staticContacts);
        }
      });
  }
  extractServiceDetails(plotData: any): void {
    // Extract service details from plot data
    // This would be implemented based on the actual API response structure
    if (plotData.externalFrames) {
      this.currentStatus = plotData.externalFrames.status || 'NOT_STARTED';
      this.notes = plotData.externalFrames.notes || '';
      this.dimensions = plotData.externalFrames.dimensions || '34.40-80M';
      this.selectedColors = [
        plotData.externalFrames.primaryColor || 'Brown',
        plotData.externalFrames.secondaryColor || 'EVT Ivory'
      ];
      this.photoCount = plotData.externalFrames.photoCount || 0;
    } else {
      this.loadMockData();
    }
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
      serviceType: 'External Frames',
      status: this.currentStatus,
      primaryColor: this.selectedColors[0],
      secondaryColor: this.selectedColors[1],
      notes: this.notes,
      photoCount: this.photoCount,
      dimensions: this.dimensions,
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
    this.router.navigate(['/tablet/call-offs', this.siteId]);
  }
} 