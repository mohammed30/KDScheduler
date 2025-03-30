import { Component, EventEmitter, Input, OnChanges, OnInit, output, Output, SimpleChanges, AfterViewInit, HostListener } from '@angular/core';
// import { VCalloffService } from '../../models/vcall-off-service-model';
// import { schedulerQueryService } from '../../services/scheduler-query.service';
import { catchError, take, takeLast, tap, throwError } from 'rxjs';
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
  
  // Source-Target popup properties
  isSourceTargetPopupVisible: boolean = false;
  sourceGridData: any[] = [];
  targetGridData: any[] = [];
  selectedSourceItems: any[] = [];
  selectedTargetItems: any[] = [];
  sourceTargetPopupTitle: string = "Select Items";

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
  ngOnInit(): void {
    debugger;
    // this.callOffData.siteId ="544";
    this.GetSitePartCompleteById(this.callOffData.siteId);
    this.GetSiteTagetCalloffs(this.callOffData.siteId);
    // this.GetSiteExestingCalloffById(this.callOffData.siteId);
    this.loadCallOffServices();
    if (this.callOffData.callRef && this.callOffData.callRef !== 0) {
    this.GetCalloffDetails(this.callOffData.callRef.toString());
    this.loadColors();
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
       console.log(this.dataSourcePartComplete, "this.dataSourcePartComplete5");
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
    this.showConfirmation(
      'Are you sure you want to add to an existing Call-Off?',
      () => this.AddToExistingCallOff(),
      'add-existing'
    );
  }
  addToNewCallOff(){
    this.showConfirmation(
      'Are you sure you want to create a new Call-Off?',
      () => this.SaveNewCallOff(),
      'add-new'
    );
  }
  saveCallOff() {
    debugger;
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
      debugger;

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

AddToExistingCallOff() {
  if (!this.callOffData) {
      console.error('Call Off data is missing.');
      return;
  }

  // Ensure there are selected rows in MainGrid
  if (!this.MainGridSelectedRowData || this.MainGridSelectedRowData.length === 0) {
      console.warn("No row selected from MainGrid.");
      this._schedulerCommand.ShowMessage('Please select at least one row from MainGrid.', MessagesTypes.warning);
      return;
  }

  // Filter and get only rows where status = 9
  const filteredRows = this.MainGridSelectedRowData.filter(row => row.status === 9);

  // Validate if at least one row has status = 9
  if (filteredRows.length === 0) {
      console.warn("No selected row has status = 9. Operation not allowed.");
      this._schedulerCommand.ShowMessage('At least one selected row must have status = 9.', MessagesTypes.error);
      return;
  }

  // Store filtered row IDs
  this.callOffData.targetCellsData = filteredRows.map(row => row.id);
  console.log("Processing rows with status = 9:", this.callOffData.targetCellsData);

  // Ensure a row is selected in PartGrid to update callRef
  if (!this.PartCallOffGridRowData) {
      console.warn("No row selected from PartGrid.");
      this._schedulerCommand.ShowMessage('Please select a row from PartGrid to update CallRef.', MessagesTypes.warning);
      return;
  }

  // Update callRef from PartGrid selected row
  const existingCallRef = this.PartCallOffGridRowData.callref;
  if (!existingCallRef) {
      console.error("Selected PartGrid row does not have a valid callRef.");
      this._schedulerCommand.ShowMessage('Selected row from PartGrid does not have a valid CallRef.', MessagesTypes.error);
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
    debugger
    this.PartCallOffGridRowData = e.selectedRowsData[0];
    // console.log("PartCallOffGridRowData   Data:", this.PartCallOffGridRowData);
  } else {
    this.PartCallOffGridRowData = null; 
  }
}

  /**
   * Handles the grid content ready event to update record counts
   * @param e The event data
   * @param countProperty The property name to store the count
   */
  onGridContentReady(e: any, countProperty: string): void {
    // Get the total count of records in the data source
    const totalCount = e.component.getDataSource().totalCount();
    this.gridCounts[countProperty] = totalCount;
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
        
        // Show a brief message to the user
        this._schedulerCommand.ShowMessage(
          'Selection cleared',
          MessagesTypes.info
        );
      }
    }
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

  ngAfterViewInit(): void {
    // Initial adjustment after view is initialized
    this.adjustLayoutForScreenSize();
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
    
    console.log('Drawer toggled:', this.isDrawerOpen);
  }

  /**
   * Opens the drawer and selects the "Existing Call-Offs" accordion item
   */
  openExistingCallOffs(): void {
    // Force the drawer to open
    this.isDrawerOpen = true;
    
    // Select the addToExisting accordion
    this.selectedAccordionItems = ['addToExisting'];
    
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
    
    console.log('Drawer opened to Existing Call-Offs section');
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
   * Opens the source-target popup with initial data
   * @param initialData Optional data to pre-populate the source grid
   * @param title Optional custom title for the popup
   */
  openSourceTargetPopup(initialData?: any[], title?: string): void {
    // For source grid: filter services with status 9 or partial
    if (initialData) {
      // If data is provided, use it but filter for status 9 or partial
      this.sourceGridData = [...initialData].filter(item => 
        item.status === 9 || item.is_partial === true
      );
    } else if (this.callOffServices) {
      // Use existing services but filter for status 9 or partial
      this.sourceGridData = [...this.callOffServices].filter(item => 
        item.status === 9 || item.is_partial === true
      );
    } else {
      this.sourceGridData = [];
    }
    
    // Target grid: Show all partial services in this site
    // Use dataSourcePartComplete as it contains all partial services for the site
    this.targetGridData = this.dataSourcePartComplete ? [...this.dataSourcePartComplete] : [];
    
    // Reset selections
    this.selectedSourceItems = [];
    this.selectedTargetItems = [];
    
    // Set popup title
    this.sourceTargetPopupTitle = title || "Service Assignment";
    
    // Show the popup
    this.isSourceTargetPopupVisible = true;
    
    // Log for debugging
    console.log('Source grid data (Status 9/Partial):', this.sourceGridData);
    console.log('Target grid data (All Partial):', this.targetGridData);
  }

  /**
   * Handles selection changes in the source grid
   * @param e Selection event data
   */
  onSourceGridSelectionChanged(e: any): void {
    this.selectedSourceItems = e.selectedRowsData;
  }

  /**
   * Handles selection changes in the target grid
   * @param e Selection event data
   */
  onTargetGridSelectionChanged(e: any): void {
    this.selectedTargetItems = e.selectedRowsData;
  }

  /**
   * Gets the display text for a status code
   * @param cellInfo The cell data containing status
   * @returns A formatted string for the status
   */
  getStatusText(cellInfo: any): string {
    if (!cellInfo.value && cellInfo.value !== 0) return 'Unknown';
    
    const statusMap: Record<number, string> = {
      0: 'New',
      1: 'In Progress',
      4: 'Complete',
      9: 'Partial',
    };
    
    return statusMap[cellInfo.value] || `Status ${cellInfo.value}`;
  }

  /**
   * Resets all selections in the source-target popup
   */
  resetSourceTargetSelection(): void {
    this.selectedSourceItems = [];
    this.selectedTargetItems = [];
    
    // Clear grid selections
    const sourceGrid = document.querySelector('#sourceGrid');
    const targetGrid = document.querySelector('#targetGrid');
    
    if (sourceGrid) {
      const instance = (sourceGrid as any).dxDataGrid?.instance;
      if (instance) instance.clearSelection();
    }
    
    if (targetGrid) {
      const instance = (targetGrid as any).dxDataGrid?.instance;
      if (instance) instance.clearSelection();
    }
    
    this._schedulerCommand.ShowMessage(
      'Selection reset',
      MessagesTypes.info
    );
  }

  /**
   * Moves selected items from source to target grid
   * Now handles the assignment of services to call-offs
   */
  moveToTarget(): void {
    if (!this.selectedSourceItems.length) {
      this._schedulerCommand.ShowMessage(
        'Please select services to assign',
        MessagesTypes.warning
      );
      return;
    }
    
    if (!this.selectedTargetItems.length) {
      this._schedulerCommand.ShowMessage(
        'Please select a target call-off',
        MessagesTypes.warning
      );
      return;
    }
    
    // Get the target call-off reference
    const targetCallOff = this.selectedTargetItems[0];
    
    // Confirm assignment with user
    this.showConfirmation(
      `Are you sure you want to assign ${this.selectedSourceItems.length} service(s) to Call-Off #${targetCallOff.callref}?`,
      () => this.processServiceAssignment(),
      'assign-services'
    );
  }
  
  /**
   * Processes the assignment of services to a call-off
   * This is called after user confirms the assignment
   */
  private processServiceAssignment(): void {
    // Get the selected call-off reference
    const targetCallRef = this.selectedTargetItems[0].callref;
    
    // Get the IDs of selected services
    const serviceIds = this.selectedSourceItems.map(item => item.id);
    
    // Show loading state
    this.isSaving = true;
    
    // Call API to update the services with the new call-off reference
    this._EditSiteAppServiceProxy.UpdatePlotServiceCallOffs(serviceIds, targetCallRef)
      .pipe(take(1))
      .subscribe({
        next: () => {
          console.log(`Successfully assigned ${serviceIds.length} service(s) to Call-Off #${targetCallRef}`);
          this._schedulerCommand.ShowMessage(
            `Successfully assigned ${serviceIds.length} service(s) to Call-Off #${targetCallRef}`,
            MessagesTypes.success
          );
          
          // Close the popup and refresh data
          this.isSourceTargetPopupVisible = false;
          this.isSaving = false;
          
          // Refresh source data
          this.GetSiteTagetCalloffs(this.callOffData.siteId);
          this.GetSitePartCompleteById(this.callOffData.siteId);
        },
        error: (error) => {
          console.error('Error assigning services to call-off:', error);
          this._schedulerCommand.ShowMessage(
            'Failed to assign services to call-off',
            MessagesTypes.error
          );
          this.isSaving = false;
        }
      });
  }

  /**
   * Confirms the selection and closes the popup
   * Updated to handle service assignment
   */
  confirmSourceTargetSelection(): void {
    // Simply call moveToTarget which now handles the assignment workflow
    this.moveToTarget();
  }

  /**
   * Cancels the selection and closes the popup
   */
  cancelSourceTargetSelection(): void {
    this.isSourceTargetPopupVisible = false;
  }
}
