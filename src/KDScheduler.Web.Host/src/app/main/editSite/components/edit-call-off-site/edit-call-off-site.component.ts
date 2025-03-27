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
  private windowHeight: number = window.innerHeight;
  private windowWidth: number = window.innerWidth;
  
  // Accordion properties
  accordionItems = [
    { title: 'Call-Off Options', id: 'callOffOptions' },
    { title: 'Add to Existing', id: 'addToExisting' }
  ];
  selectedAccordionItems = ['callOffOptions', 'addToExisting'];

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
  getCallOffTypeName(typeIdObj: { typeid?: number }): string {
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
  
    return typeIdObj && typeIdObj.typeid !== undefined 
      ? callOffTypeMap[typeIdObj.typeid] || 'Unknown' 
      : 'Unknown';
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
  toggleDrawer() {
    this.isDrawerOpen = !this.isDrawerOpen;
    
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
}
