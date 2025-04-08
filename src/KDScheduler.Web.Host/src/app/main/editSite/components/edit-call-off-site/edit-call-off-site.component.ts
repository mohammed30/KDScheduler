import { Component, EventEmitter, Input, OnChanges, OnInit, output, Output, SimpleChanges, AfterViewInit, HostListener, ViewChild } from '@angular/core';
// import { VCalloffService } from '../../models/vcall-off-service-model';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
import { catchError, take, takeLast, tap, throwError, mergeMap, map, of, forkJoin } from 'rxjs';
import { Appointment, calloffUpdateModel } from '../../models/calloff-model';
// import { StatusClasses } from '../../Enums/status-classes';
// import { schedulerCommandService } from '../../services/scheduler-command.service';
// import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { CalloffDto, ColoursDto } from '@shared/service-proxies/service-proxies';
import { PlotEditCalloffByIdResult, VCalloffService } from '@app/main/schedule/models/vcall-off-service-model';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { UpdateCallOffParameters } from '@app/main/schedule/models/selected-service-dto';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { StatusClassesWithGradient } from '@app/main/schedule/Enums/status-classes';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { DateTime } from '@node_modules/@types/luxon';
import { EditSiteAppServiceProxy ,Tab, TabService} from '../../editSite.service';
import { SchedulerMapperService } from '@app/main/schedule/services/scheduler-mapper.service';
import { DeferBlockBehavior } from '@node_modules/@angular/core/testing';

// Declare SweetAlert for TypeScript
declare const Swal: any;

@Component({
  selector: 'app-edit-call-off-site',
  templateUrl: './edit-call-off-site.component.html',
  styleUrls: ['./edit-call-off-site.component.css'],
  providers: [TabService], 
})
export class EditCallOffSiteComponent implements OnInit, AfterViewInit {
  @Input() isPopupVisible: boolean;
  @Input() isEditCalloff: boolean;
  @Output() onClose = new EventEmitter();
  isShowEditCalloffpopupVisible :boolean = true;
  @Input() callOffData: calloffUpdateModel;
  @Input() plotId :string;
  employees: Tab[];
  colors: ColoursDto[];
  callOffServices: any;
  updatedService: VCalloffService[] = [];
  isColorPopupVisible: boolean = false;
  dataSourceExestingCalloff: any;
  dataSourcePartComplete: any;
  reminderDate: Date | null;
  colours: ColoursDto[];
  isSaving = false;
  isShowButtonVisible: boolean = false;
  MainGridSelectedRowData:  any[] = [];
  PartCallOffGridRowData: any = null; 
  isDrawerOpen: any;
  public windowHeight: number = window.innerHeight;
  public windowWidth: number = window.innerWidth;
  
  // Component/grid references 
  @ViewChild('sourceGrid', { static: false }) sourceGridInstance: any;
  @ViewChild('targetGrid', { static: false }) targetGridInstance: any;
  
  // Source-Target popup properties
  sourceTargetPopupVisible: boolean = false;
  sourceTargetPopupTitle: string = "Assign Services to Call-Off";
  sourceGridData: any[] = [];
  targetGridData: any[] = [];
  selectedSourceItems: any[] = [];
  selectedTargetItem: any = null;
  hasCompletedAssignments: boolean = false;
  
  // Accordion properties
  accordionItems = [
    { title: 'Call-Off Actions', id: 'callOffOptions' },
    { title: 'Existing Call-Offs', id: 'addToExisting' }
  ];
  selectedAccordionItems = ['callOffOptions', 'addToExisting'];

  // Source-Target grid columns
  sourceTargetGridColumns = [
    { dataField: 'id', caption: 'ID', visible: false },
    { dataField: 'plotRef', caption: 'Plot', allowEditing: false },
    { dataField: 'serviceName', caption: 'Service', allowEditing: false },
    { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: false },
    { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
  ];

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.showConfirmation(
        'Are you sure you want to save these changes?',
        () => this.saveCallOff(),
        'save'
      );
    },
  };

  gridColumns = [
    { dataField: 'plotRef', caption: 'Plot', allowEditing: false },
    { dataField: 'serviceName', caption: 'Service', allowEditing: false },
    { dataField: 'qty', caption: 'Qty', dataType: 'number', allowEditing: true },
    { dataField: 'unitCost', caption: 'Per/m', dataType: 'number', allowEditing: true },
    { dataField: 'price', caption: 'Price', dataType: 'number', allowEditing: false },
  ];

  private _totalPrice: number = 0;
  CalloffDataSource: any;
  dataSourceTagetCalloffs: any;
  gridCounts: { [key: string]: number } = {
    targetCalloffsCount: 0,
    existingCalloffsCount: 0
  };
  callOffAllServices: any;

  // Collection properties for lookups and data sources
  services: any[] = [];
  servicesList: any[] = []; // Original services list from API
  serviceStatus: any[] = [];
  callOffTypes: any[] = [];
  callOfftypes: any[] = []; // Original call-off types from API

  // Raw API response and structured data storage
  rawCallOffResponse: any = null;
  callOffAllServicesData: any = { raw: null, items: [] };
  callPartOffAllServices: any[];

  get totalPrice(): number {
    return this._totalPrice;
  }

  set totalPrice(value: number) {
    this._totalPrice = value;
  }

  constructor(
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private TabService: TabService,private _schedulerMapper: SchedulerMapperService, private _schedulerQuery: schedulerQueryService,private _schedulerCommand: schedulerCommandService,public _schedulerUtilities: SchedulerUtilitiesService,
  ) {
    this.employees = TabService.getEmployees();
  }
  
  /**
   * Initializes the service status lookup values
   */
  private setupServiceStatus(): void {
    this.serviceStatus = [
      { id: 0, name: 'New' },
      { id: 1, name: 'In Progress' },
      { id: 2, name: 'Scheduled' },
      { id: 3, name: 'Pending' },
      { id: 4, name: 'Complete' },
      { id: 5, name: 'Cancelled' },
      { id: 8, name: 'In Process' },
      { id: 9, name: 'Complete' }
    ];
  }
  
  ngOnInit(): void {
    // Initialize additional component properties
    this.setupServiceStatus();
    
    // this.callOffData.siteId ="544";
    this.GetSitePartCompleteById(this.callOffData.siteId);
    this.GetSiteTagetCalloffs(this.callOffData.siteId);
    // this.GetSiteExestingCalloffById(this.callOffData.siteId);
    this.loadCallOffServices();
    if (this.callOffData.callRef && this.callOffData.callRef !== 0) {
    this.GetCalloffDetails(this.callOffData.callRef.toString());
    this.loadColors();
    this.GetServicesBySiteId(this.callOffData.siteId);
    this.GetPartServiceBySiteId(this.callOffData.siteId);
    }
    
  }

  ngOnChanges(): void {
    this.loadCallOffServices();
    if (this.callOffData.colors.trim()) this.loadColors();
  }
  private loadColors(): void {
    this._schedulerQuery
      .GetColorsCallOffFromPlotServices(this.callOffData.callRef)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.colors = res;
        },
        error: (err) => {
          console.error('Error loading colors:', err);
        },
      });
  } 
  GetSiteTagetCalloffs(siteId: string) {
    this._EditSiteAppServiceProxy.GetSiteTagetCalloffs(siteId).subscribe({
     next: (response) => {
       const itemsArray = response.body.result.items;
       this.dataSourceTagetCalloffs = itemsArray.map((item) => item.calloff);
       console.log(this.dataSourceTagetCalloffs, "this.dataSourceTagetCalloffs");
     },
     error: (err) => {
         console.error('Error saving reminder:', err);
        },
      });
  } 
  GetSitePartCompleteById(siteId: string) {
    this._EditSiteAppServiceProxy.GetSitePartCompleteById(siteId).subscribe({
     next: (response) => {
       const itemsArray = response.body.result.items;
       this.dataSourcePartComplete = itemsArray.map((item) => item.calloff);
      //  console.log(this.dataSourcePartComplete, "this.dataSourcePartComplete5");
     },
     error: (err) => {
         console.error('Error saving reminder:', err);
     },
 });
}

  /**
   * Get the display name for a call-off type
   * @param data Can be either a row data object or a direct type id object
   * @returns The display name for the call-off type
   */
  getCallOffTypeName(data: any): string {
    if (!data) return 'Unknown';

    // Handle both cases:
    // 1. When called from [calculateCellValue] with row data object
    // 2. When called directly with an object that has typeid property
    const typeId = typeof data === 'object' ? 
      (typeof data.typeid !== 'undefined' ? data.typeid : null) : data;

    const callOffTypeMap = {
      0: 'CallOff',
      1: 'Snag',
      2: 'SiteVisit',
      3: 'Extra',
      4: 'SnagExtra',
      5: 'Meeting',
      6: 'InOffice',
      7: 'SickAndHoliday',
      9: 'SnagCallOff',
      10: 'UnAvailable'
    };
  
    return typeId !== null ? callOffTypeMap[typeId] || `Type ${typeId}` : 'Unknown';
  }

  updateTotal() {
    return this.totalPrice;
    // return this.totalPrice + this.callOffData.notesprice;
  }
  // private loadColors(): void {
  //   this._scedulerQuery
  //     .getcolores()
  //     .pipe(take(1))
  //     .subscribe({
  //       next: (res) => {
  //         const colorList = this.callOffData.colors
  //           .trim()
  //           .split(',')
  //           .map((color) => color.trim());

  //         this.colours = res.filter((color) => colorList.includes(color.id.toString()));
  //       },
  //       error: (err) => {
  //         console.error('Error loading colors:', err);
  //       },
  //     });
  // }
  GetCalloffDetails(calloffid: string) {
    this._EditSiteAppServiceProxy
        .GetCalloffDetails(calloffid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                this.CalloffDataSource = itemsArray.map((item) => item.calloff);
                // console.log(this.CalloffDataSource , "this.CalloffDataSource ");
                this.callOffData.callRef=Number(this.CalloffDataSource[0]?.callref);
                this.callOffData.datescheduled=this.CalloffDataSource[0]?.datescheduled;
                this.callOffData.requestedBy=this.CalloffDataSource[0]?.requested_by;
                this.callOffData.noOfStaff=this.CalloffDataSource[0]?.index_staff_number;
                this.callOffData.sitetext=this.CalloffDataSource[0]?.sitetext;
                this.callOffData.date=this.CalloffDataSource[0]?.date_created;
                this.callOffData.otherJobs=this.CalloffDataSource[0]?.job_notes;
                this.callOffData.otherPrice=this.CalloffDataSource[0]?.totalprice;
                this.callOffData.fitToCancellation=this.CalloffDataSource[0]?.date_created;
                this.callOffData.am=this.CalloffDataSource[0]?.am;
                this.callOffData.notes=this.CalloffDataSource[0]?.notes;
                // this.callRef=Number(this.CalloffDataSource[0]?.callref);
                // this.calloffId =Number(this.CalloffDataSource[0]?.id);
            },
        });
  }
  loadCallOffServices() {
    this._schedulerQuery
      .getVCallOffServices(this.callOffData.callRef)
      .pipe(take(1))
      .subscribe((services) => {
        this.callOffServices = services;
        this.callOffServices.forEach((service) => {
          service.removed = false;
        });
        this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
      });
  }
  /**
   * Helper method to safely extract call-off data from API response
   * @param response The response from the GetCallOffEdit API
   * @returns An array of call-off objects
   */
  private extractCallOffData(response: any): any[] {
    try {
      console.log('Extracting data from:', response);
      
      // Check if response is directly an array
      if (Array.isArray(response)) {
        console.log('Response is an array with', response.length, 'items');
        return response;
      }
      
      // Check for items property directly in response
      if (response && response.items && Array.isArray(response.items)) {
        console.log('Found items array with', response.items.length, 'items');
        return response.items;
      }
      
      // Check for result.items property
      if (response && response.result && response.result.items && Array.isArray(response.result.items)) {
        console.log('Found result.items array with', response.result.items.length, 'items');
        return response.result.items;
      }
      
      // Check if response has body.result.items structure
      if (response && response.body && response.body.result && Array.isArray(response.body.result.items)) {
        console.log('Found body.result.items array with', response.body.result.items.length, 'items');
        return response.body.result.items;
      }
      
      // Try to extract from a different structure
      if (response && typeof response === 'object') {
        // Log available keys for debugging
        console.log('Object keys in response:', Object.keys(response));
        
        // Look for any array property that might contain the data
        for (const key of Object.keys(response)) {
          const value = response[key];
          if (Array.isArray(value) && value.length > 0) {
            console.log(`Found array in property "${key}" with ${value.length} items`);
            return value;
          }
        }
      }
      
      // Return empty array if unable to extract data
      console.warn('Could not extract call-off data from response, returning empty array');
      return [];
    } catch (error) {
      console.error('Error extracting call-off data:', error);
      return [];
    }
  }
  // GetCallOffBySiteId(siteId: string) {
  //   this._EditSiteAppServiceProxy.GetCallOffBySiteId(siteId).subscribe({
  //     next: (response) => {
  //       const itemsArray = response.body.result;
  //       this.callOffAllServices = itemsArray.map((item) => item.plotService);
  //       console.log(response,'response');
  //     },
  //   });
  // }
  GetPartServiceBySiteId(siteId: string) {
    this._EditSiteAppServiceProxy.GetPartServiceBySiteId(siteId).subscribe({
      next: (response) => {
        const itemsArray = response.body.result;
        // console.log(itemsArray,'itemsArraywqeqweqwewq');
       this.callPartOffAllServices = itemsArray.map((item) => item.plotService);
        console.log(this.callPartOffAllServices,'this.callPartOffAllServices');
        // console.log('Raw API response from GetPartCallOffBySiteId:', response);
      },
    });
  }
  GetServicesBySiteId(siteId: string) {
    console.log('Getting all services for site ID:', siteId);
    
    this._EditSiteAppServiceProxy
      .GetPartServiceBySiteId(siteId)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          // Log the full response without any processing
          console.log('Raw API response from GetAllService:', response);
          
          // Check if response has body
          if (response.body) {
            console.log('Response has body property');
            console.log('Response body:', response.body);
          }
          
          // Check if response has result
          if (response.result) {
            console.log('Response has result property');
            console.log('Response result:', response.result);
          }
          
          // Check if there's a body.result
          if (response.body && response.body.result) {
            console.log('Response has body.result property');
            console.log('Response body.result:', response.body.result);
          }
          
          // Store the raw response for debugging
          this.rawCallOffResponse = response.body.result.map((item) => item.plotService);;
          console.log(this.rawCallOffResponse,'this.rawCallOffResponse');
          try {
            // Try to correctly extract items from the response
            let itemsArray = [];
            
            if (response.body && response.body.result && response.body.result.items) {
              itemsArray = response.body.result.items;
              console.log('Extracted items from response.body.result.items:', itemsArray.length);
            } else if (response.result && response.result.items) {
              itemsArray = response.result.items;
              console.log('Extracted items from response.result.items:', itemsArray.length);
            } else if (response.items) {
              itemsArray = response.items;
              console.log('Extracted items from response.items:', itemsArray.length);
            }
            
            // Map items to calloff objects if possible
            if (itemsArray.length > 0 && itemsArray[0].calloff) {
              this.callOffAllServices = itemsArray.map((item) => item.calloff);
              console.log('Mapped items to calloff objects:', this.callOffAllServices.length);
            } else {
              // Otherwise just use the items directly
              this.callOffAllServices = itemsArray;
              console.log('Using items directly as callOffAllServices:', this.callOffAllServices.length);
            }
            
            // Check if we have anything
            if (!this.callOffAllServices || this.callOffAllServices.length === 0) {
              console.warn('No calloff services found in the response');
            }
            
            // Store the raw items and extracted data for easier access
            this.callOffAllServicesData = {
              raw: response,
              items: this.callOffAllServices
            };
            
            // If the popup is visible, update the sourceGridData with status 9 services
            if (this.sourceTargetPopupVisible) {
              // Filter for status 9 services
              const status9Services = this.callOffAllServices.filter(service => {
                if (!service) return false;
                
                if (service.status !== undefined) {
                  console.log(`Service ID: ${service.id || 'unknown'}, Status: ${service.status}`);
                  return service.status === 9 || service.status === '9';
                }
                return false;
              });
              
              console.log(`Found ${status9Services.length} services with status 9`);
              
              // Update the source grid data
              this.sourceGridData = status9Services;
              
              // Show appropriate message
              if (this.sourceGridData.length > 0) {
                // this._schedulerCommand.ShowMessage(
                //   `Found ${this.sourceGridData.length} completed services ready for assignment`,
                //   MessagesTypes.success
                // );
              } else {
                // this._schedulerCommand.ShowMessage(
                //   'No completed services (Status 9) were found',
                //   MessagesTypes.info
                // );
              }
            }
          } catch (err) {
            console.error('Error processing response:', err);
            this.callOffAllServices = [];
            
            // If the popup is visible, show error message
            if (this.sourceTargetPopupVisible) {
              this.sourceGridData = [];
              this._schedulerCommand.ShowMessage(
                'Error processing services data: ' + (err.message || 'Unknown error'),
                MessagesTypes.error
              );
            }
          }
        },
        error: (err) => {
          console.error('Error fetching call-offs from GetAllService:', err);
          this._schedulerCommand.ShowMessage(
            'Failed to load call-offs data: ' + (err.message || err.statusText || 'Unknown error'),
            MessagesTypes.error
          );
          
          // If the popup is visible, clear source grid data
          if (this.sourceTargetPopupVisible) {
            this.sourceGridData = [];
          }
        }
      });
  }
  // loadCallOffServices() {
  //   debugger
  //   this._scedulerQuery
  //     .getVCallOffServices(this.plotId)
  //     .pipe(take(1))
  //     .subscribe((response) => {
  //       const itemsArray  = response;
  //       this.callOffServices = itemsArray.items.map((item) => item.plotService);
  //       console.log(this.callOffServices,'this.callOffServices');
  //       // const itemsArray = response.body.result.items;
  //       // this.callOffServices= itemsArray.items.map((item) => item.plotService);
  //       // this.callOffServices.forEach((plotService) => {
  //       //   plotService.removed = false;
  //       // });
  //       // this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
  //     });
  // }

  // updateTotal() {
  //   return this.totalPrice + this.callOffData.notesprice;
  // }
  addToExistingCallOff(){
    // Open the source-target popup to let the user select a call-off
    this.sourceTargetPopupTitle = "Select Call-Off for Assignment";
    this.sourceTargetPopupVisible = true;
    
    // Clear any previous selections
    this.resetSourceTargetSelection();
    
    // Get call-offs for the site if not already loaded
    if (!this.dataSourceTagetCalloffs || this.dataSourceTagetCalloffs.length === 0) {
      this.GetSiteTagetCalloffs(this.callOffData.siteId);
    }
    
    // The actual assignment will happen when the user confirms their selection
    // in the popup via the confirmSourceTargetSelection method
  }
  
  /**
   * Takes selected services from the Available Services (Partially Complete) grid
   * and shows a popup to select a call-off for assignment
   */
  addAllToExistingCallOff(): void {
    // Check if any services are selected from the Partially Complete grid
    if (!this.selectedSourceItems || this.selectedSourceItems.length === 0) {
      console.warn("No services selected from Partially Complete grid.");
      this._schedulerCommand.ShowMessage('Please select at least one service to assign.', MessagesTypes.warning);
      return;
    }
    
    console.log(`${this.selectedSourceItems.length} services selected for assignment`);
    
    // Open the source-target popup to let the user select a call-off
    this.sourceTargetPopupTitle = "Select Call-Off for Assignment";
    this.sourceTargetPopupVisible = true;
    
    // Get call-offs for the site if not already loaded
    if (!this.dataSourceTagetCalloffs || this.dataSourceTagetCalloffs.length === 0) {
      this.GetSiteTagetCalloffs(this.callOffData.siteId);
    }
    
    // The actual assignment will happen when the user confirms their selection
    // in the popup via the confirmSourceTargetSelection method
  }
  
  addToNewCallOff(){
    this.showConfirmation(
      'Are you sure you want to create a new Call-Off?',
      () => this.SaveNewCallOff(),
      'add-new'
    );
  }
  saveCallOff() {
    // debugger;
    if (this.isSaving) return;

    this.isSaving = true;

    const model = new UpdateCallOffParameters();
    
  
    model.input = new CalloffDto(); 

    if (this.reminderDate) {
        model.reminderDate = this.reminderDate.toISOString();
    } else {
        model.reminderDate = null;
    }

    model.updatedServices = this.updatedService;
    model.removedServices = this.callOffServices.filter((x) => x.removed).map((x) => x.id);

  
    // model.input.callref = this.callOffData?.callRef;
    model.input.duration = this.callOffData?.duration ?? 1; 
    model.input.job_notes = this.callOffData?.jobNotes;
    model.input.notes = this.callOffData?.notes;
    model.input.am = this.callOffData?.am ?? false;
    // model.input.index_staff_number = this.callOffData.index_staff_number;
    // model.input.index_staff_qty = this.callOffData?.index_staff_qty;
    model.input.colours = '';
    model.input.notesprice = this.callOffData?.notesprice;
    model.input.requested_by = this.callOffData?.requestBy ;
    model.input.plot_description = this.callOffData?.plot_description;
    model.input.next_available = false;
    model.input.sitetext = this.callOffData?.sitetext ;
    
    model.input.index_staff_qty= this.callOffData?.noOfStaff ;

    this._schedulerCommand
      .UpdateCallOff(model)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this._schedulerCommand.ShowMessage(
            `Call Off ${this.callOffData.callRef} Updated Successfully`,
            MessagesTypes.success,
          );

          this.isSaving = false;
          this.closePopup(false);
        },
        error: (err) => {
          console.error(err);
          this.isSaving = false;
        },
      });
}

SaveNewCallOff() {
  if (!this.callOffData) {
      console.error('Call Off data is missing.');
      return;
  }
  this.callOffData.targetCellsData = this.MainGridSelectedRowData
  .filter(row => row.status === 9)
  .map(row => row.id);

  // Ensure selected rows exist
  if (this.MainGridSelectedRowData && this.MainGridSelectedRowData.length > 0) {
      console.log("Updating callOffData from selected rows:", this.MainGridSelectedRowData);


      // Store all selected row IDs
      this.callOffData.targetCellsData = this.MainGridSelectedRowData.map(row => row.id);

      // Check if any selected row has status = 9
      const hasStatus9 = this.MainGridSelectedRowData.some(row => row.status === 9);
      if (hasStatus9) {
          console.warn("One or more selected rows have status = 9. Processing accordingly...");
          this._schedulerCommand.ShowMessage('Selected row(s) contain status = 9.', MessagesTypes.warning);
      }

      // Update service description from the first selected row
      this.callOffData.service_description = this.MainGridSelectedRowData[0]?.serviceName || this.callOffData.service_description;

      // Force status to 4
      this.callOffData.status = 4;
  } else {
      console.warn("No row selected from MainGrid.");
  }

  this.isSaving = true;

  const model = new CalloffDto();
  model.am = this.callOffData.am;
  model.staffid = this.callOffData.staffId;
  model.sitetext = this.callOffData.site;
  model.typeid = this.callOffData.typeId;
  model.status = this.callOffData.status;
  model.callref = this.callOffData.callRef;
  model.duration = this.callOffData.duration;
  model.job_notes = this.callOffData.jobNotes || '';
  model.plot_description = this.callOffData.plots;
  model.requested_by = this.callOffData.requestBy;
  model.index_staff_qty = this.callOffData.noOfStaff || 1;
  model.service_description = this.callOffData.service_description || '';
  model.totalprice = this.callOffData.applicatorPrice;
  model.datescheduled = this.callOffData.datescheduled;
  model.hide_site_notes = this.callOffData.hideSiteNotes;
  model.next_available =false;
  model.hide_spec_notes = this.callOffData.hideSpecificationNotes;
  model.siteid = Number(this.callOffData.siteId);

  this._EditSiteAppServiceProxy.SaveNewCallOffe(model)
      .pipe(
          take(1),
          tap((newSavedCalloff: any) => {
              console.log('Call Off saved:', newSavedCalloff);
              this._schedulerCommand.ShowMessage(`Call Off saved successfully`, MessagesTypes.success);

              const callref = newSavedCalloff?.result?.callref;
              if (!callref) {
                  console.error('CallRef is missing from the response.');
                  return;
              }

              const plotserviceIds = this.callOffData.targetCellsData;
              console.log("Updating plot service call-offs for:", plotserviceIds);

              this._EditSiteAppServiceProxy.UpdatePlotServiceCallOffs(plotserviceIds, callref)
                  .pipe(take(1))
                  .subscribe({
                      next: () => {
                          this.isSaving = false;
                          this.isPopupVisible = false;
                          this.onClose.emit(true);
                      },
                      error: (updateError) => {
                          console.error('Error updating plot service call-off:', updateError);
                          this._schedulerCommand.ShowMessage('Failed to update Call Off.', MessagesTypes.error);
                      }
                  });

          }),
          catchError(error => {
              console.error('Error saving Call Off:', error);
              this._schedulerCommand.ShowMessage('Failed to save Call Off.', MessagesTypes.error);
              return throwError(() => error);
          })
      )
      .subscribe({
          next: () => {
              this.isSaving = false;
          },
          error: () => {
              this.isSaving = false;
          }
      });
}

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data.status;
      const typeId = e.data.typeid;
      e.rowElement.classList.remove(...Object.values(StatusClassesWithGradient).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }

  onSelectionChanged(e: any): void {
    if (e.selectedRowsData.length > 0) {
      this.MainGridSelectedRowData = e.selectedRowsData;
      console.log("Selected Row Data:", this.MainGridSelectedRowData);
    } else {
      this.MainGridSelectedRowData = []; 
    }
    if (!e.selectedRowsData.length && !e.currentDeselectedRowKeys.length) return;
    e.selectedRowsData.forEach((row: VCalloffService) => {
      this.updateRowSelection(row.id, true, -row.price);
    });

    e.currentDeselectedRowKeys.forEach((row: VCalloffService) => {
      this.updateRowSelection(row.id, false, row.price);
    });

    this.callOffServices = [...this.callOffServices];
    if (e.selectedRowsData.length > 0) {
      this.isShowButtonVisible = e.selectedRowsData.every(row => row.status === 9);
    } else {
      this.isShowButtonVisible = false;
    }
  }

  private updateRowSelection(rowId: number, isRemoved: boolean, priceChange: number): void {
    const existingRow = this.callOffServices.find((r) => r.id === rowId);
    if (!existingRow) return;

    if (existingRow.removed !== isRemoved) {
      existingRow.removed = isRemoved;
      this.totalPrice += priceChange;
    }

    this.callOffServices = this.callOffServices.map((r) => (r.id === rowId ? { ...existingRow } : r));
  }

  onRowUpdating(e: any): void {
    const updatedData = e.newData as VCalloffService;
    const existingData = e.oldData as VCalloffService;

    const newQty = updatedData.qty ?? existingData.qty;
    const newUnitCost = updatedData.unitCost ?? existingData.unitCost;

    if (this.validateRowUpdate(newQty, newUnitCost)) {
      const newPrice = (newQty || 0) * (newUnitCost || 0);
      existingData.price = newPrice;

      const existingServiceIndex = this.updatedService.findIndex((x) => x.id === existingData.id);
      if (existingServiceIndex === -1) {
        this.updatedService.push(existingData);
      } else {
        this.updatedService[existingServiceIndex] = existingData;
      }

      this.updateRowData(existingData, updatedData, newPrice);
    }
  }

  private validateRowUpdate(newQty: number, newUnitCost: number): boolean {
    if (newUnitCost < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Unit cost cannot be negative.', MessagesTypes.error);
      return false;
    }

    if (newQty < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Quantity cannot be negative.', MessagesTypes.error);
      return false;
    }

    return true;
  }

  private updateRowData(existingData: VCalloffService, updatedData: VCalloffService, newPrice: number): void {
    const rowIndex = this.callOffServices.findIndex((row) => row.id === existingData.id);
    if (rowIndex !== -1) {
      this.callOffServices[rowIndex] = { ...existingData, ...updatedData, price: newPrice };
    }

    this.callOffServices = [...this.callOffServices];
    this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
  }

  setCallOffColor(selectedColors: string[]): void {
    if (selectedColors && selectedColors.length > 0) {
      const colorString = selectedColors.join(', ');
      // this.callOffData.colors = colorString;
    } else {
      // this.callOffData.colors = '';
    }
  }

  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any) {
    this.windowHeight = window.innerHeight;
    this.windowWidth = window.innerWidth;
    this.adjustLayoutForScreenSize();
  }

  /**
   * Initialize component properties after view is initialized
   */
  ngAfterViewInit(): void {
    // Initial adjustment after view is initialized
    this.adjustLayoutForScreenSize();
    
    // Initialize callOffTypes from existing lookup data
    if (this.callOfftypes && this.callOfftypes.length) {
      this.callOffTypes = this.callOfftypes.map(type => ({
        id: type.id,
        name: type.name
      }));
    } else {
      // Default call-off types if not available
      this.callOffTypes = [
        { id: 1, name: 'First Fix' },
        { id: 2, name: 'Second Fix' },
        { id: 3, name: 'Other' }
      ];
    }
    
    // Load services data if available
    if (this.servicesList && this.servicesList.length) {
      this.services = this.servicesList.map(service => ({
        id: service.id,
        name: service.name
      }));
    }
  }

  /**
   * Adjusts layout based on screen size
   */
  private adjustLayoutForScreenSize(): void {
    // You can add specific layout adjustments based on screen size here
    if (this.windowWidth < 768) {
      // Mobile adjustments
      this.isDrawerOpen = false; // Always close drawer on mobile
    }
  }

  /**
   * Improved drawer toggle with scroll position reset
   */
  toggleDrawer(accordionId?: string): void {
    this.isDrawerOpen = !this.isDrawerOpen;
    
    // If an accordion ID is provided, select that specific accordion item
    if (accordionId && this.isDrawerOpen) {
      this.selectedAccordionItems = [accordionId];
    }
    
    // Reset scroll position when opening drawer
    if (this.isDrawerOpen) {
      setTimeout(() => {
        const drawerContent = document.querySelector('.dx-drawer-content');
        if (drawerContent) {
          const scrollableElements = drawerContent.querySelectorAll('.dx-scrollable-container');
          scrollableElements.forEach(element => {
            (element as HTMLElement).scrollTop = 0;
          });
        }
      }, 100);
    }
    
    // console.log('Drawer toggled:', this.isDrawerOpen);
  }

  /**
   * Opens the drawer and selects the "Existing Call-Offs" accordion item
   */
  openExistingCallOffs(): void {
    // Force the drawer to open
    if (!this.isDrawerOpen) { 
      this.isDrawerOpen = true;

      // Reset scroll position
    setTimeout(() => {
      const drawerContent = document.querySelector('.dx-drawer-content');
      if (drawerContent) {
        const scrollableElements = drawerContent.querySelectorAll('.dx-scrollable-container');
        scrollableElements.forEach(element => {
          (element as HTMLElement).scrollTop = 0;
        });
      }
    }, 100);
    }
    else{
      this.isDrawerOpen = false;
    } 
    // Select the addToExisting accordion
    // this.selectedAccordionItems = ['addToExisting'];
    
    
    
    // console.log('Drawer opened to Existing Call-Offs section');
  }

  showConfirmation(message: string, callback: () => void, action: string = 'default'): void {
    // Set icon and title based on action type
    let icon = 'question';
    let title = 'Confirm Action';
    
    switch(action) {
      case 'add-new':
        title = 'Create New Call-Off';
        icon = 'info';
        break;
      case 'add-existing':
        title = 'Add to Existing Call-Off';
        icon = 'info';
        break;
      case 'save':
        title = 'Save Changes';
        icon = 'warning';
        break;
      default:
        title = 'Confirm Action';
        icon = 'question';
    }
    
    // Temporarily adjust popup z-index
    this.adjustDxPopupZIndex(5000);
    
    // Ensure SweetAlert appears above all elements
    // https://sweetalert2.github.io/#configuringTheLookAndFeelOfSweetalerts
    Swal.fire({
      title,
      text: message,
      icon,
      showCancelButton: true,
      confirmButtonText: 'Yes, proceed',
      cancelButtonText: 'Cancel',
      customClass: {
        confirmButton: 'btn btn-success mx-2',
        cancelButton: 'btn btn-danger mx-2',
        popup: 'swal2-high-z-index'
      },
      buttonsStyling: false,
      focusConfirm: false,
      // Display position on top of all other elements
      position: 'center',
      backdrop: true,
      // High z-index to overcome any elements
      allowOutsideClick: false,
      // Set a timer to ensure SweetAlert has time to display
      didOpen: (modal) => {
        // Ensure the SweetAlert is visible on top
        const container = Swal.getContainer();
        if (container) {
          container.style.zIndex = '20000';
        }
      },
      didClose: () => {
        // Restore popup z-index
        this.adjustDxPopupZIndex(10001);
      }
    }).then((result: any) => {
      if (result.isConfirmed) {
        callback();
      }
    });
  }
  
  /**
   * Temporarily adjusts the z-index of DxPopup elements
   * @param zIndex The new z-index value
   */
  private adjustDxPopupZIndex(zIndex: number): void {
    setTimeout(() => {
      const popups = document.querySelectorAll('.dx-popup-wrapper');
      popups.forEach((popup: HTMLElement) => {
        popup.style.zIndex = zIndex.toString();
      });
    }, 0);
  }

  /**
   * Opens the source-target popup for service assignment
   */
  openSourceTargetPopup(): void {
    console.log('Opening source-target popup');
    
    // Set popup title
    this.sourceTargetPopupTitle = 'Assign Services to Call-Off';
    
    // Reset selections
    // this.resetSourceTargetSelection();
    
    // Clear sourceGridData first
    this.sourceGridData = [];
    
    // Show the popup with a loading indicator
    this.sourceTargetPopupVisible = true;
    
    // Check if we have a valid site ID
    if (!this.callOffData || !this.callOffData.siteId) {
      console.error('No site ID available for loading services');
      this._schedulerCommand.ShowMessage(
        'Missing site information. Cannot load services.',
        MessagesTypes.error
      );
      return;
    }
    
    // Check if we already have data from GetAllService
    if (this.callOffAllServices && this.callOffAllServices.length > 0) {
      console.log('Using existing data from GetAllService:', this.callOffAllServices.length);
      
      try {
        // Filter for status 9 services from the existing data
        const status9Services = this.callOffAllServices.filter(service => {
          // Handle null/undefined services
          if (!service) return false;
          
          // Check for status property
          if (service.status !== undefined) {
            // Include only status 9 (handle both number and string cases)
            return service.status === 9 || service.status === '9';
          }
          return false;
        });
        
        console.log(`Found ${status9Services.length} services with status 9 from existing data`);
        
        // Update the source grid data
        this.sourceGridData = status9Services;
        
        // Display appropriate message
        if (this.sourceGridData.length > 0) {
          this._schedulerCommand.ShowMessage(
            `Found ${this.sourceGridData.length} completed services ready for assignment`,
            MessagesTypes.success
          );
        } else {
          // this._schedulerCommand.ShowMessage(
          //   'No completed services (Status 9) were found',
          //   MessagesTypes.info
          // );
        }
      } catch (error) {
        console.error('Error processing existing data:', error);
        this._schedulerCommand.ShowMessage(
          'Error processing services data',
          MessagesTypes.error
        );
        // Fall back to a fresh API call if processing existing data fails
        this.loadServicesFromAPI();
      }
    } else {
      // No existing data, so make a fresh API call
      console.log('No existing data from GetAllService, making fresh API call');
      this.loadServicesFromAPI();
    }
    
    // Set up target grid data - try multiple data sources in order of preference
    console.log('Setting up target grid data');
    
    // First try dataSourcePartComplete (partial completion call-offs)
    if (this.dataSourcePartComplete && this.dataSourcePartComplete.length > 0) {
      console.log('Using dataSourcePartComplete for target grid:', this.dataSourcePartComplete.length, 'items');
      this.targetGridData = this.callPartOffAllServices;
    } 
    // Then try dataSourceTagetCalloffs
    else if (this.dataSourceTagetCalloffs && this.dataSourceTagetCalloffs.length > 0) {
      console.log('Using dataSourceTagetCalloffs for target grid:', this.dataSourceTagetCalloffs.length, 'items');
      this.targetGridData = this.dataSourceTagetCalloffs;
    }
    // Then try callOffAllServices if it has callrefs
    else if (this.callOffAllServices && this.callOffAllServices.length > 0) {
      // Filter to only include items with callref property (valid call-offs)
      const validCallOffs = this.callOffAllServices.filter(item => item && item.callref);
      
      if (validCallOffs.length > 0) {
        console.log('Using filtered callOffAllServices for target grid:', validCallOffs.length, 'items');
        this.targetGridData = validCallOffs;
      } else {
        console.warn('No valid call-offs found in callOffAllServices');
        this.targetGridData = [];
      }
    }
    // Otherwise, empty array
    else {
      console.warn('No call-off data available for target grid');
      this.targetGridData = [];
    }
    
    console.log('targetGridData set with', this.targetGridData?.length || 0, 'items');
    
    // Ensure a detailed log of the first item for debugging
    if (this.targetGridData && this.targetGridData.length > 0) {
      console.log('Target grid first item sample:', this.targetGridData[0]);
    }
    
    // If target grid data is empty, show a message
    if (!this.targetGridData || !this.targetGridData.length) {
      console.warn('No target call-offs available');
      this._schedulerCommand.ShowMessage(
        'No target call-offs available for assignment',
        MessagesTypes.warning
      );
    } else {
      // this._schedulerCommand.ShowMessage(
      //   `${this.targetGridData.length} call-offs available as targets`,
      //   MessagesTypes.info
      // );
    }
  }
  
  /**
   * Load services data from API for the source grid
   */
  private loadServicesFromAPI(): void {
    // Show loading message
    // this._schedulerCommand.ShowMessage(
    //   'Loading available services...',
    //   MessagesTypes.info
    // );
    
    // Call GetAllService to get fresh data - it will now directly update sourceGridData
    this.GetServicesBySiteId(this.callOffData.siteId);
  }

  /**
   * Refreshes the source grid data
   */
  refreshSourceGrid(): void {
    // console.log('Refreshing source grid data');
    
    // Show loading message
    // this._schedulerCommand.ShowMessage(
    //   'Refreshing available services...',
    //   MessagesTypes.info
    // );
    
    // Clear current data to show loading indicator
    this.sourceGridData = [];
    
    // Call GetAllService to refresh the data - it will now directly update sourceGridData
    this.GetServicesBySiteId(this.callOffData.siteId);
  }

  /**
   * Handles selection change in the source grid
   * @param event The selection changed event
   */
  onSourceGridSelectionChanged(event: any): void {
    this.selectedSourceItems = event.selectedRowsData || [];
    console.log('Source selection changed:', this.selectedSourceItems);
  }

  /**
   * Handles selection change in the target grid
   * @param event The selection changed event
   */
  onTargetGridSelectionChanged(event: any): void {
    try {
      const selected = event.selectedRowsData || [];
      
      // Log detailed information about the selection
      console.log('Target grid selection changed:', {
        selectedCount: selected.length,
        selectedRowKeys: event.selectedRowKeys,
        deselectedRowKeys: event.currentDeselectedRowKeys
      });
      
      // Update the selected target item
      if (selected.length > 0) {
        this.selectedTargetItem = selected[0];
        console.log('Target selection details:', {
          callref: this.selectedTargetItem.callref,
          id: this.selectedTargetItem.id,
          typeid: this.selectedTargetItem.typeid,
          typeLabel: this.getCallOffTypeName(this.selectedTargetItem)
        });
        
        // Show a success message with the selection
        // this._schedulerCommand.ShowMessage(
        //   `Selected target Call-Off: ${this.selectedTargetItem.callref}`,
        //   MessagesTypes.success
        // );
      } else {
        // Clear the selected target if nothing is selected
        this.selectedTargetItem = null;
        console.log('Target selection cleared');
      }
    } catch (error) {
      console.error('Error processing target grid selection:', error);
      this._schedulerCommand.ShowMessage(
        'Error processing selection',
        MessagesTypes.error
      );
      this.selectedTargetItem = null;
    }
  }

  /**
   * Gets the display text for a status code
   * @param rowData The row data containing status
   * @returns A formatted string for the status
   */
  getStatusText(rowData: any): string {
    // Check if we received full row data or just a value
    // This handles both cases when used as a cell value calculator
    const status = typeof rowData === 'object' ? 
      (rowData ? rowData.status : null) : 
      rowData;
    
    // Handle null/undefined/empty status
    if (status === null || status === undefined) {
      return 'Unknown';
    }
    
    // Handle string status values (convert to number if possible)
    const statusNum = typeof status === 'string' ? parseInt(status, 10) : status;
    
    // Debug logging
    // console.log(`Formatting status: ${status} (${typeof status}) -> ${statusNum}`);
    
    const statusMap: Record<number, string> = {
      0: 'New',
      1: 'In Progress',
      2: 'Scheduled',
      3: 'Pending',
      4: 'Complete',
      5: 'Cancelled',
      8: 'In Process',
      9: 'Complete'  // Status 9 shows as Complete
    };
    
    return statusMap[statusNum] || `Status ${status}`;
  }

  /**
   * Resets all selections in the source-target popup
   */
  resetSourceTargetSelection(): void {
    this.selectedSourceItems = [];
    this.selectedTargetItem = null;
    this.hasCompletedAssignments = false;
    
    if (this.sourceGridInstance) {
      this.sourceGridInstance.clearSelection();
    }
    
    if (this.targetGridInstance) {
      this.targetGridInstance.clearSelection();
    }
  }
  
  /**
   * Cancels the source-target selection and closes the popup
   */
  cancelSourceTargetSelection(): void {
    // Reset all selections
    this.resetSourceTargetSelection();
    
    // Hide the popup
    this.sourceTargetPopupVisible = false;
    
    console.log('Source-target selection cancelled');
  }

  /**
   * Moves selected items from source to target
   */
  moveToTarget(): void {
    if (!this.selectedSourceItems.length) {
      this._schedulerCommand.ShowMessage(
        'Please select at least one service from the source grid',
        MessagesTypes.warning
      );
      return;
    }
    
    if (!this.selectedTargetItem) {
      this._schedulerCommand.ShowMessage(
        'Please select a target Call-Off to receive the services',
        MessagesTypes.warning
      );
      return;
    }
    
    try {
      console.log(`Assigning ${this.selectedSourceItems.length} services to Call-Off ${this.selectedTargetItem.callref}`);
      
      // Extract service IDs for assignment
      const serviceIds = this.selectedSourceItems.map(service => service.id);
      
      if (!serviceIds.length) {
        this._schedulerCommand.ShowMessage(
          'Selected services do not have valid IDs',
          MessagesTypes.error
        );
        return;
      }
      
      console.log('Service IDs to assign:', serviceIds);
      console.log('Target Call-Off:', this.selectedTargetItem);
      
      // Process the assignment - here we would typically call the API
      // For now, we'll simulate success until the API is implemented
      // this.processServiceAssignment(serviceIds, this.selectedTargetItem.callref);
      
      // This success simulation can be replaced with actual API call when available
      this.hasCompletedAssignments = true;
      
      this._schedulerCommand.ShowMessage(
        `${this.selectedSourceItems.length} service(s) assigned to Call-Off ${this.selectedTargetItem.callref}`,
        MessagesTypes.success
      );
      
      // Remove assigned items from source grid to prevent reassignment
      this.sourceGridData = this.sourceGridData.filter(item => 
        !this.selectedSourceItems.some(selected => selected.id === item.id)
      );
      
      // Reset selection after successful assignment
      this.resetSourceTargetSelection();
    } catch (error) {
      console.error('Error assigning services:', error);
      this._schedulerCommand.ShowMessage(
        'Error assigning services to Call-Off: ' + (error.message || 'Unknown error'),
        MessagesTypes.error
      );
    }
  }
  
  /**
   * Process service assignment API call
   * @param serviceIds IDs of services to assign
   * @param targetCallOffRef Target call-off reference
   */
  processServiceAssignment(serviceIds: number[], targetCallOffRef: string): void {
    console.log('Processing service assignment:', { serviceIds, targetCallOffRef });
    
    // This is where the actual API call would be implemented
    // For example:
    // this._EditSiteAppServiceProxy.UpdatePlotServiceCallOffs(serviceIds, targetCallOffRef)
    //   .pipe(take(1))
    //   .subscribe({
    //     next: () => {
    //       console.log('Successfully assigned services to CallOff:', targetCallOffRef);
    //       this._schedulerCommand.ShowMessage(
    //         `Services assigned to CallOff ${targetCallOffRef} successfully`,
    //         MessagesTypes.success
    //       );
    //     },
    //     error: (err) => {
    //       console.error('Error assigning services to CallOff:', err);
    //       this._schedulerCommand.ShowMessage(
    //         'Failed to assign services to CallOff',
    //         MessagesTypes.error
    //       );
    //     }
    //   });
    
    // For now, we simulate success
    this.hasCompletedAssignments = true;
  }

  /**
   * Confirms source-target selection and closes the popup
   */
  confirmSourceTargetSelection(): void {
    console.log("Confirming selection in source-target popup");
    
    // If we came from addToExistingCallOff, process the assignment
    if (this.sourceTargetPopupTitle === "Select Call-Off for Assignment") {
      if (this.PartCallOffGridRowData) {
        // Show confirmation before proceeding
        this.showConfirmation(
          `Are you sure you want to add to existing Call-Off ${this.PartCallOffGridRowData.callref}?`,
          () => this.AddToExistingCallOff(),
          'add-existing'
        );
      } else {
        this._schedulerCommand.ShowMessage(
          'Please select a Call-Off to assign services to.',
          MessagesTypes.warning
        );
        return; // Don't close the popup, let the user select a call-off
      }
    } else {
      // Handle other confirmation cases
      if (this.selectedTargetItem) {
        this.processServiceAssignment(
          this.selectedSourceItems.map(item => item.plotService_id),
          this.selectedTargetItem.callref
        );
      }
    }
    
    // Only close popup if a selection was made and confirmed
    if ((this.sourceTargetPopupTitle === "Select Call-Off for Assignment" && this.PartCallOffGridRowData) ||
        (this.sourceTargetPopupTitle !== "Select Call-Off for Assignment" && this.selectedTargetItem)) {
      this.sourceTargetPopupVisible = false;
    }
  }

  /**
   * Adds selected services to an existing call-off
   */
  AddToExistingCallOff() {
    if (!this.callOffData) {
      console.error('Call Off data is missing.');
      return;
    }

    // Get selected services based on context
    let selectedServices = [];
    
    // If we're operating on MainGridSelectedRowData (from the main grid)
    if (this.MainGridSelectedRowData && this.MainGridSelectedRowData.length > 0) {
      // Filter and get only rows where status = 9
      const filteredRows = this.MainGridSelectedRowData.filter(row => row.status === 9);
      
      // Validate if at least one row has status = 9
      if (filteredRows.length === 0) {
        console.warn("No selected row has status = 9. Operation not allowed.");
        this._schedulerCommand.ShowMessage('At least one selected row must have status = 9.', MessagesTypes.error);
        return;
      }
      
      // Store filtered row IDs
      selectedServices = filteredRows.map(row => row.id);
      console.log("Processing rows with status = 9:", selectedServices);
    } 
    // If we're operating on selectedSourceItems (from the source grid in popup)
    else if (this.selectedSourceItems && this.selectedSourceItems.length > 0) {
      selectedServices = this.selectedSourceItems.map(item => item.plotService_id);
      console.log("Processing selected source items:", selectedServices);
    }
    else {
      console.warn("No services selected for assignment.");
      this._schedulerCommand.ShowMessage('Please select at least one service to assign.', MessagesTypes.warning);
      return;
    }
    
    // Set the services to be assigned
    if (!this.callOffData) {
      this.callOffData = { targetCellsData: [] } as calloffUpdateModel;
    }
    this.callOffData.targetCellsData = selectedServices;

    // Ensure a call-off is selected
    if (!this.PartCallOffGridRowData) {
      console.warn("No Call-Off selected.");
      this._schedulerCommand.ShowMessage('Please select a Call-Off to assign services to.', MessagesTypes.warning);
      return;
    }

    // Update callRef from selected call-off
    const existingCallRef = this.PartCallOffGridRowData.callref;
    if (!existingCallRef) {
      console.error("Selected Call-Off does not have a valid callRef.");
      this._schedulerCommand.ShowMessage('Selected Call-Off does not have a valid reference number.', MessagesTypes.error);
      return;
    }

    console.log("Updating to existing CallRef:", existingCallRef);

    this.isSaving = true;

    this._EditSiteAppServiceProxy.UpdatePlotServiceCallOffs(this.callOffData.targetCellsData, existingCallRef)
      .pipe(take(1))
      .subscribe({
        next: () => {
          console.log("Successfully added to existing CallOff:", existingCallRef);
          this._schedulerCommand.ShowMessage(`Added to existing CallOff ${existingCallRef} successfully`, MessagesTypes.success);
          this.isSaving = false;
          this.isPopupVisible = false;
          this.onClose.emit(true);
        },
        error: (updateError) => {
          console.error('Error adding to existing CallOff:', updateError);
          this._schedulerCommand.ShowMessage('Failed to add to existing CallOff.', MessagesTypes.error);
          this.isSaving = false;
        }
      });
  }
  
  onPartCallOffGridSelectionChanged(e: any){
    if (e.selectedRowsData.length > 0) {
      this.PartCallOffGridRowData = e.selectedRowsData[0];
      // console.log("PartCallOffGridRowData Data:", this.PartCallOffGridRowData);
    } else {
      this.PartCallOffGridRowData = null; 
    }
  }

  /**
   * Handles grid content ready event, tracking count and adjusting height
   * @param e The grid content ready event
   * @param countProperty The property to store row count in, if needed
   */
  onGridContentReady(e: any, countProperty?: string): void {
    // Store grid record count if countProperty is provided
    if (countProperty) {
      this.gridCounts[countProperty] = e.component.getVisibleRows().length;
      console.log(`Grid ${countProperty} has ${this.gridCounts[countProperty]} records`);
    }
    
    // Also adjust the grid height
    this.adjustGridHeight(e, e.element.id);
  }

  /**
   * Adjusts the height of a grid based on its content and container
   * @param e The grid event object
   * @param gridId The ID of the grid element
   */
  adjustGridHeight(e: any, gridId: string): void {
    try {
      const grid = e.component;
      const rowCount = grid.getVisibleRows().length;
      const hasData = rowCount > 0;
      
      // Get the grid element
      const gridElement = document.getElementById(gridId);
      if (!gridElement) return;
      
      // Calculate appropriate height based on content
      let height = 0;
      
      if (hasData) {
        // Base height on row count with min/max values
        const rowHeight = 35; // Approximate height of each row
        const headerHeight = 45; // Approximate height of grid header
        const pagerHeight = 50; // Approximate height of pager
        
        // Calculate height based on number of rows plus header and pager
        // with a maximum of 500px
        height = Math.min(
          rowCount * rowHeight + headerHeight + pagerHeight,
          500
        );
        
        // Ensure minimum height even with few rows
        height = Math.max(height, 200);
      } else {
        // Default height for empty grid
        height = 200;
      }
      
      // Apply the calculated height
      grid.option('height', height);
      
      // console.log(`Adjusted ${gridId} height to ${height}px with ${rowCount} rows`);
    } catch (error) {
      console.error(`Error adjusting grid height for ${gridId}:`, error);
    }
  }

  /**
   * Calculates the appropriate height for a grid based on data array length
   * @param dataArray The data array to calculate height for
   * @param minRows Minimum number of rows to show
   * @returns The calculated height in pixels
   */
  calculateGridHeight(dataArray: any[], minRows: number = 5): number {
    // Default row height
    const rowHeight = 35;
    
    // Header and pager heights
    const headerHeight = 45;
    const pagerHeight = 50;
    
    // Calculate row count (either data length or minimum rows)
    const rowCount = dataArray && dataArray.length > 0 
      ? Math.max(dataArray.length, minRows)
      : minRows;
    
    // Calculate height with a maximum of 500px
    const height = Math.min(
      rowCount * rowHeight + headerHeight + pagerHeight,
      500
    );
    
    // Ensure minimum height
    return Math.max(height, 200);
  }

  /**
   * Clears the current grid selection
   * @param gridId Optional ID of the specific grid to clear
   */
  clearCallOffSelection(gridId?: string): void {
    // Get the data grid instance from the component
    let selector = '.grid-container dx-data-grid';
    
    // If a specific grid ID is provided, use that
    if (gridId) {
      selector = `#${gridId}`;
    }
    
    const dataGrid = document.querySelector(selector);
    if (dataGrid) {
      const instance = (dataGrid as any).dxDataGrid?.instance;
      if (instance) {
        // Clear the selection
        instance.clearSelection();
        // Reset the selected row data
        this.PartCallOffGridRowData = null;
      }
    }
  }

  /**
   * Adds selected services from the source grid to an existing call-off
   */
  AddSelectedToExistingCallOff(): void {
    // Validate that we have selected items
    if (!this.selectedSourceItems || this.selectedSourceItems.length === 0) {
      console.warn("No services selected from source grid.");
      this._schedulerCommand.ShowMessage('Please select at least one service to assign.', MessagesTypes.warning);
      return;
    }
    
    console.log(`${this.selectedSourceItems.length} services selected for assignment`);
    
    // Open the source-target popup to let the user select a call-off
    this.sourceTargetPopupTitle = "Select Call-Off for Assignment";
    this.sourceTargetPopupVisible = true;
    
    // Get call-offs for the site if not already loaded
    if (!this.dataSourceTagetCalloffs || this.dataSourceTagetCalloffs.length === 0) {
      this.GetSiteTagetCalloffs(this.callOffData.siteId);
    }
    
    // The actual assignment will happen when the user confirms their selection
    // in the popup via the confirmSourceTargetSelection method
  }

  /**
   * Creates a new call-off for selected services in the source grid
   */
  SaveAllNewCallOff(): void {
    // Validate that we have selected items
    if (!this.selectedSourceItems || this.selectedSourceItems.length === 0) {
      console.warn("No services selected from source grid.");
      this._schedulerCommand.ShowMessage('Please select at least one service to assign to a new Call-Off.', MessagesTypes.warning);
      return;
    }
    
    // Show confirmation before proceeding
    this.showConfirmation(
      `Are you sure you want to create a new Call-Off for ${this.selectedSourceItems.length} service(s)?`,
      () => {
        // Process the selected services
        console.log(`Creating new Call-Off for ${this.selectedSourceItems.length} selected services`);
        
        // Extract service IDs from selectedSourceItems
        const serviceIds = this.selectedSourceItems.map(item => item.plotService_id);
        console.log("Services for new Call-Off:", serviceIds);
        
        // Set the services to be assigned
        if (!this.callOffData) {
          this.callOffData = { targetCellsData: [] } as calloffUpdateModel;
        }
        this.callOffData.targetCellsData = serviceIds;
        
        // Update service description from the first selected item if available
        if (this.selectedSourceItems[0]?.service_name) {
          this.callOffData.service_description = this.selectedSourceItems[0].service_name;
        }
        
        // Create a new Call-Off (reusing the SaveNewCallOff logic but with selectedSourceItems)
        this.SaveNewCallOff();
      },
      'add-new'
    );
  }
}
