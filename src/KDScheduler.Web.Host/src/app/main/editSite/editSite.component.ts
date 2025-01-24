import { AfterViewInit, Component, Injector, Input, OnDestroy, OnInit, ViewChild ,EventEmitter, Output } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { map, Subject, takeUntil } from 'rxjs';
import { CellInfo, Customer, EditSiteAppServiceProxy, PriorityEntity, SelectedRange } from './editSite.service';
import { Paginator } from 'primeng/paginator';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxDataGridComponent, DxTextBoxComponent ,DxPopupModule, DxToolbarModule } from 'devextreme-angular';
import { GridData, GridDataService2 } from './grid-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { EditSiteRoutingModule } from './editSite-routing.module'; // Correct name here
import { truncateSync } from 'fs';
import { DxoDataSourceComponent } from '@node_modules/devextreme-angular/ui/nested';
import CustomStore from 'devextreme/data/custom_store';
import { DataSourceforGrid } from '../schedule/models/get-deleted-tasks-model';
import { CellClickEvent, CellDblClickEvent, CellPreparedEvent, ContentReadyEvent } from 'devextreme/ui/data_grid';
import { Appointment, appointmentUpdateModel } from '../schedule/models/calloff-model';
import { DateTime } from 'luxon';

import { LazyLoadEvent } from 'primeng/api';
import { ICON_REGISTRY_PROVIDER } from '@node_modules/@angular/material/icon';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { SelectedCellInfo } from './models/SelectedCellInfo';
import dxButton from '@node_modules/devextreme/ui/button';
import { SnagPramaters } from './models/snag-Pramaters';
import { ThemeSelectionPanelComponent } from '@app/shared/layout/theme-selection/theme-selection-panel.component';
import { calloffUpdateModel, plotUpdateModel,plotModel } from './models/calloff-model';
import { schedulerCommandService } from '../schedule/services/scheduler-command.service';
import { MessagesTypes } from '../schedule/Enums/dev-extreeme-meesages';

@Component({
    templateUrl: './editSite.component.html',
    styleUrls: ['./editSite.component.css'],
    providers: [EditSiteAppServiceProxy],
    animations: [appModuleAnimation()],
})
export class EditSiteComponent extends AppComponentBase implements OnInit, OnDestroy,AfterViewInit {
  isDoubleClickPopupVisible: boolean = false;
  doubleClickData: { column: string; value: any; rowData: any } | null = null;
  onCellDblClick(e: CellDblClickEvent): void {
    // Only respond to data rows (skip header, group, etc.)
    if (e.rowType !== 'data') {
      return;
    }

    const column = e.column as any;

    if (column.command) {
      return;
    }

    if (!column.dataField) {
      return;
    }

    if (e.value === undefined || e.value === null) {
      return;
    }

    this.doubleClickData = {
      column: column.caption || column.dataField, 
      value: e.value,
      rowData: e.data, 
    };

    // Show the popup
    this.isDoubleClickPopupVisible = true;
  }
  closeDoubleClickPopup(): void {
    this.isDoubleClickPopupVisible = false;
    this.doubleClickData = null; // Clear the data
  }

  // AddEditCalloff() {
  //  
  //   this.isShowEditCalloffpopupVisible= true;
  // }

 
  // ShowAddEditNote() {
  //   this.isAdminSiteNotesPopupVisible = true;
  //   this.IsAdminSiteNote=false;
  // }
  // AddReminder() {
  //   this.ShowAddReminder();
  // }

// [x: string]: any;
public plotData: plotModel;
public callOffData: calloffUpdateModel;
  plotServiceDataSource: any[] = []; // Source for dynamic service names
  plotDataSource: any[] = []; // Data for rows in the grid
  staticColumns: any[] = []; // Static columns like plot_ref and house_name
  dynamicColumns: any[] = []; // Dynamic columns from service_name
  allColumns: any[] = []; // Combined columns for the grid
    Cdata: GridData[] = [];
    @Input() IsEditMode: boolean = false;
    @ViewChild('paginator', { static: true }) paginator: Paginator;
    @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;
    @ViewChild(DxDataGridComponent) dataGrid !: DxDataGridComponent;
    @ViewChild('MainGrid') MainGrid !: DxDataGridComponent;
    @ViewChild('DisableOnOff') DisableOnOff: dxButton;
    @Output() onClose = new EventEmitter<boolean>();
    isMeatingPopupVisible: boolean = false;
    isAddSnagPopupVisible: boolean = false;
    isEditSnagPopupVisible: boolean = false;
    isDeleteSnagPopupVisible: boolean = false;
    isHouseTypesPopupVisible: boolean = false;
    isSyteVisitsPopupVisible: boolean = false;
    isShowAddNewPlotPopupVisible: boolean = false;
    isVariationRulesPopupVisible: boolean = false;
    isAuditLogPopupVisible: boolean = false;
    isAdminSiteNotesPopupVisible: boolean = false;
    isContextMenuVisible: boolean = false;
    IsAdminSiteNote:boolean =false;
    contextMenuTarget: any = null;
    IsEdit: boolean = false;
    isEditCalloff:boolean=false;
    isShowCreateReminderpopupVisible : boolean = false;
    isShowAuditLogCalloffpopupVisible: boolean = false;
    isShowEditCalloffpopupVisible: boolean = false;
    isShowCalloffColorsSitepopupVisible :boolean= false;
    selectedCell: { rowIndex: number; columnIndex: number } | null = null;
    status:string ;
    siteName:string = '';
    Snags : SnagPramaters;
    GetCustomersDataSource: any;
    appointmentSelectedToUpdate = new appointmentUpdateModel();
    trendValues: any;
    priorityEntities: PriorityEntity[];
    selectionPriorityId: number;
    colorPriority: string;
    currentCustomer: Customer;
    rowIndex!: Number;
    dataSource2: DataSource;
    gridDataSource: any[] = [];
    contextMenuItems: any[] = [];
    // contextMenuTarget: string = '';
    contextMenuVisible: boolean = false;
    MainGridDataSource:  DataSourceforGrid;
    CalloffEditDataSource: any;
    siteDataSource: any;
    // data: CellInfo[] = [];
    data: SelectedCellInfo[] = [];
    buttonText:string;
    selectedRange:SelectedRange = {};
    shiftSelectRange: SelectedRange = {};
    isSelectionStopped!: boolean;
    cellInfos: CellInfo[] = [];
    loadIndicatorVisible: boolean = false;
    loadCustemerVisible: boolean = false;
    isPopForDeletedCallOffs: boolean = false;
    ShowSnags: boolean = false;
    GdataSource : DataSource;
    GdataSourcePaging : DataSource;
    highlightedValue: string | null = null;
    lastClickedCell: HTMLElement | null = null;
    SiteContactDataSource: any;
    isDisabled:boolean =false;
    isDisabledMenu:boolean =false;
    isTooltipVisible:boolean=false;
    // plotServiceDataSource: any;
    houseDataSource: any;
    AllFilter: boolean = true;
    ActiveCustomersFilter: boolean = false;
    InactiveCustomersFilter: boolean = false;
    isPopForEditSnag: boolean = false;
    CompleteSiteFilter: boolean = false;
    isLoading: boolean = true;
    
    tooltipVisible: boolean = false;
tooltipTarget: string = '';
selectedRowData: any = {};
loadOptions: any = {
  skip: 0,      
  take: 10,     
};
    siteId: string = '';
    items = [{text: 'Add New Plot', icon: 'addtableheader',onItemClick: () => this.ShowAddNewPlot(event)},
    { text: 'Edit Plot',icon: 'edittableheader',onItemClick: () => this.ShowEditPlot(event) },
    { text: 'Delete Plot' ,icon: 'trash',onItemClick: () => this.ShowDeletePlot(event,this.loadOptions) },
    { text: 'Add Snag',icon: 'add',onItemClick: () => this.ShowAddSnagCalloff(event) },
    { text: 'Edit Colors' ,icon: 'palette',onItemClick: () => this.showCalloffColors(event) },
    { text: 'Audit Log' ,icon: 'info',onItemClick: () => this.ShowAuditLogCalloff(event) },
    ];
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
    ];

    contextMenuForPlot = [{text: 'Add New Plot', icon: 'addtableheader',onItemClick: () => this.ShowAddNewPlot(event)},
      { text: 'Edit Plot',icon: 'edittableheader',onItemClick: () => this.ShowEditPlot(event) },
      { text: 'Delete Plot' ,icon: 'trash',onItemClick: () => this.ShowDeletePlot(event,this.loadOptions) },
      { text: 'Add Snag',icon: 'add',onItemClick: () => this.ShowAddSnagCalloff(event) },
      { text: 'Edit Colors' ,icon: 'palette',onItemClick: () => this.showCalloffColors(event) },
      { text: 'Audit Log' ,icon: 'info',onItemClick: () => this.ShowAuditLogCalloff(event) },
      ];
    // Define context menu items for other columns
    contextMenuForOtherColumns = [
      { text: 'Edit Call off', icon: 'info', onItemClick: () => this.AddEditCalloff(event) },
      { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(event) },
      { text: 'Add Edit Note', icon: 'add', onItemClick: () => this.ShowAddEditNote(event) },
    ];
    zeroStartMenuItems = [
      { text: 'Create Call off', icon: 'add', onItemClick: () => this.AddEditCalloff(event) },
      { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(event) }
    ];
    SelectedtMenuItems = [
      { text: 'Add to Current Call off', icon: 'add', onItemClick: () => this.AddEditCalloff(event) },
    ];
    
      isPopupVisible = false;
      popupData: { Callref: number; plot_description: string; service_description: string; datescheduled:string; Assinto:string; status:string;} | null = null;

   tabs: { label: string; content: string; }[];
  activeTab: { label: string; content: string; };
  loadingVisible: boolean;
  totalRecords: any;
  pageSize: number = 10;
  CalloffDataSource: any;
  disabled = true;
    

  // tooltipTarget: HTMLElement;
  tooltipContent: any;
  plotId: any;
    constructor(
        injector: Injector,
        private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
        private _gridDataService: GridDataService2 ,
        private _schedulerCommand:schedulerCommandService,
        private route: ActivatedRoute
    ) {
        super(injector);
        this.onRefreshEvent();
        this.plotData = {
          plotid: '',
          plotref:'',
          IsEdit:false,
          houseType:'',
          houseTypeid:0,
          siteId:'',
          site:'',
          selectedPlot:0,
          selectedHouse:0,
        };
        this.emailButtonOptions = {
          icon: 'email',
          stylingMode: 'contained',
          text: 'Send',
          onClick: () => {
            const message = "Email is sent to";
          },
        };
        this.closeButtonOptions = {
          text: 'Close',
          stylingMode: 'outlined',
          type: 'normal',
          onClick: () => {
            
          },
        };
    }
    highlightedCell: HTMLElement | null = null;
    ShowAuditLogCalloff(event) {
     ; 
      this.isShowAuditLogCalloffpopupVisible = true;
    }
    ShowAddReminder()
    {
      this.isShowCreateReminderpopupVisible = true;
    }
    showEditCalloff()
    {
     
      this.isShowEditCalloffpopupVisible = true;
      this.isEditCalloff=true;
    }
    showAddCalloff()
    {
      this.isShowEditCalloffpopupVisible = true;
      this.isEditCalloff=false;
    }
    showCalloffColors(event){
      this.isShowCalloffColorsSitepopupVisible = true;
    }
    closeCalloffColors()
    {
      this.isShowCalloffColorsSitepopupVisible = false;
    }
    closeEditCalloff(){
      this.isShowEditCalloffpopupVisible = false;
    }
   
    ShowAddSnagCalloff(event) {
      this.showAddSnagPopup();
    }
    // ShowDeletePlot(event) {

    //   this.message.confirm(
    //     `Are you sure you want to delete this Plot?`,
    //     '',
    //     (result: boolean) => {
    //       if (result) {
    //         this.closePopup(true);
    //       } else {
    //         this.closePopup(false); 
    //       }
    //     }
    //   );
    // }
    // ShowEditPlot() {
    //  ;
    //   this.isShowAddNewPlotPopupVisible= true;
    // }
    // ShowAddNewPlot() {
    //  ;
    //   this.isShowAddNewPlotPopupVisible= true;
    // }
    closeAddNewPlot() {
      this.isShowAddNewPlotPopupVisible = false;
    }
    showAuditLogPopup() {
   ;
      this.isAuditLogPopupVisible = true;
    }
    onCloseAuditLogPopup() {
      this.isAuditLogPopupVisible = false;
    }
    onCloseVariationRulesPopup() {
      this.isVariationRulesPopupVisible = false;
    }
     
    showAdminSiteNotesPopup() {
      this.isAdminSiteNotesPopupVisible = true;
      this.IsAdminSiteNote=true;
    }
    onCloseAdminSiteNotesPopup() {
      this.isAdminSiteNotesPopupVisible = false;
    }
    ngOnInit(): void {
    
   
    

      this.route.queryParams.subscribe((params) => {
        const siteId = params['siteId'];
        this.siteId = siteId; 
        if (siteId) {
          this.MainGridDataSource = new DataSourceforGrid();
          this.MainGridDataSource.key = 'plot_ref';
          this.MainGridDataSource.load = (loadOptions: any) => this.fetchData(loadOptions);
          console.log(this.MainGridDataSource,'MainGridDataSource')
          this.GetSiteDetails(siteId); // Your logic to handle the siteId
          const defaultPageNumber = '1';
          const defaultPageSize = '10';
          this.GetHouseDetails(siteId);
          this.GetSiteContact(siteId);          

          // this.callOffData.colors='green';

        } else {
          console.error('No siteId found in query parameters.');
        }
      });
 
        // this.loadPlotServiceData();
        
        this.combineColumns();
        this._gridDataService.getGridData().subscribe((data) => {
            this.Cdata = data;
        });
    }
      fetchData(loadOptions: any): Promise<any> {
        const pageIndex = Math.floor(loadOptions.skip / this.pageSize) + 1;
        const pageSize = loadOptions.take;
        return this._EditSiteAppServiceProxy
          .GetGridDetailsPaging(this.siteId, pageIndex.toString(), pageSize.toString())
          .pipe(
            map((response) => ({
              data: response.data,
              totalCount: response.totalCount,
            })),
          )
          .toPromise();
      }
      emailButtonOptions: Record<string, unknown>;

  closeButtonOptions: Record<string, unknown>;
   fillEmptyCell(columnName: string, rowData: any): string {
    if (columnName === 'house_name' && !rowData[columnName]) {
      return 'Unknown House'; // Default value for house_name
    }

    if (columnName === 'External Frames' && !rowData[columnName]) {
      return 'Not Started'; // Default value for External Frames
    }

    if (columnName === 'Internal Frames' && !rowData[columnName]) {
      return 'Pending'; // Default value for Internal Frames
    }

    // Return the original value if not empty
    return rowData[columnName];
  }
  selectAll() {
    // this.MainGrid.instance.selectAll();
    // this.pageSize=1;
  }

  deselectAll() {
    // this.MainGrid.instance.deselectAll();

  }
  ShowVisit(){
    this.isSyteVisitsPopupVisible = true;
  }
  ShowMeating(){
    this.isMeatingPopupVisible = true;  
  }
  closeMeating(){
    this.isMeatingPopupVisible = false;  
  }
  onRefreshEvent() {
    // this.onCurrentDateChange(this.currentDate);
    // this.getTasks();
    // this.getApplicators();
  }
    private mapAppointmentDataToModel(appointmentData: Appointment): appointmentUpdateModel {
      return {
        am: appointmentData.am ?? false,
        staffId: appointmentData.ownerId?.[0] ?? 10, // Default to 10 if no ownerId is provided
        start_time: appointmentData.start_time ?? 0, // Default value if not provided
        status: appointmentData.status ?? 5, // Default status to 5
        typeId: appointmentData.typeId ?? 0,
        date: appointmentData.startDate ?? null,
        callRef: appointmentData.callref ?? 0,
        endDate: appointmentData.endDate ?? null,
        duration: appointmentData.duration ?? 0,
        notes: appointmentData.notes?.trim() ?? "", // Safely trim and default to an empty string
        startDate: appointmentData.startDate ?? null,
        site: appointmentData.sitetext?.trim() ?? "", // Safely trim and default to an empty string
        otherJobs: appointmentData.notes?.trim() ?? "", // Safely trim and default to an empty string
        percentageOfDay: appointmentData.duration ?? 0, // Assuming duration represents percentage
        title: appointmentData.description?.trim() ?? "",
        noOfStaff: appointmentData.index_staff_qty ?? 1,
        jobNotes: appointmentData.job_notes?.trim() ?? "",
        applicatorPrice: 500, // Default to a fixed price; consider making it dynamic
        datescheduled: appointmentData.datescheduled ?? null,
        requestBy: appointmentData.requestedBy?.trim() ?? "",
        hideSiteNotes: appointmentData.hide_site_notes ?? false,
        plots: appointmentData.plot_description?.trim() ?? "",
        fitToCancellation: appointmentData.next_available ?? false,
        hideSpecificationNotes: appointmentData.hide_spec_notes ?? false,
      } as appointmentUpdateModel;
    }
    showEditSnagPopup(): void {
      this.isEditSnagPopupVisible = true;
      this.Snags = { siteId:this.siteId , showSnags: false, editSnags: true, deleteSnags: false };
  }
  showDeleteSnagPopup(): void {
   
  this.isDeleteSnagPopupVisible = true;
  this.Snags = {siteId:this.siteId  ,showSnags: false, editSnags: false, deleteSnags: true };
}
closePopup(refreshData: boolean): void {
  this.isPopupVisible = false;
  this.onClose.emit(refreshData);
}
onCloseEditSnagPopup() {
  this.isEditSnagPopupVisible = false;
}
onCloseDeleteSnagPopup() {
  this.isDeleteSnagPopupVisible = false;
}
    showAddSnagPopup() {
      this.isAddSnagPopupVisible = true;

      // const appointmentData: Appointment = {
      //   id: 0,
      //   text: 'Static Appointment',
      //   siteid: 1001,
      //   sitetext: 'Default Site',
      //   am: false,
      //   ownerId: [10],
      //   start_time: 9, // Example: 9 AM
      //   status: 5, // Example status
      //   typeId: 2, // Example typeId
      //   startDate: new Date(), // Current date as default
      //   callref: 12345, // Example call reference
      //   endDate: new Date(new Date().getTime() + 60 * 60 * 1000), // 1 hour after startDate
      //   duration: 60, // Duration in minutes
      //   notes: 'Default notes',
      //   datescheduled: DateTime.fromJSDate(new Date()), // Convert JS Date to DateTime
      //   requestedBy: 'System', // Example requestedBy value
      //   job_notes: '', // Default empty job notes
      //   totalprice: 0, // Default price
      //   hide_site_notes: false,
      //   hide_spec_notes: false,
      //   description: 'Default Description',
      //   plot_description: '',
      //   next_available: false,
      //   index_staff_qty: 1,
      //   note_count: 0,
      //   borderColor: '#000000', // Default border color
      //   ftcStatus: 0, // Default status
      //   notesprice: 0, // Default notes price
      //   createdBy: 'System', // Example creator

        // datescheduled: DateTime.fromJSDate(new Date()), // Convert JS Date to DateTime
        // requestedBy: 'System', // Example requestedBy value
        // job_notes: '', // Default empty job notes
        // totalprice: 0, // Default price
        // hide_site_notes: false,
        // hide_spec_notes: false,
        // description: 'Default Description',
        // plot_description: '',
        // next_available: false,
        // index_staff_qty: 1,
        // note_count: 0,
      // };
    
      // Map the static appointment data to the update model
      // this.appointmentSelectedToUpdate = this.mapAppointmentDataToModel(appointmentData);
    
      // Show the popup
      // this.isEditSnagPopupVisible = true;
      // this.isPopForEditSnag = true;
    }
    onCloseAddSnagPopup()
    {
      this.isAddSnagPopupVisible = false;
    }
    showVariationRulesPopup() {
      this.isVariationRulesPopupVisible = true;
    }
 loadToggleDisabled(): void {
  if (this.gridDataSource[0]?.disabled === 'True') {
    this.isDisabled = !this.isDisabled;

    // Update the button text based on the new state
    this.buttonText = this.isDisabled ? 'Disable NO OFF' : 'Disable NO ON';



    // this.DisableOnOff.instance. = 'Enable';
    return;
  }
 }

    toggleDisabled(): void {
     ;
      this.isDisabled = !this.isDisabled;

      // Update the button text based on the new state
      this.buttonText = this.isDisabled ? 'Disable NO OFF' : 'Disable NO ON';
      const siteId = this.siteId; // Replace with the actual site ID
       // Replace with "Off" to toggle off
      this._EditSiteAppServiceProxy.ToggleDisableOn(siteId).subscribe({
        next: (response) => {
          console.log('Toggle successful:', response);
          // Optionally, update the UI or notify the user of success here
        },
        error: (err) => {
          console.error('Error toggling disable status:', err);
          // Optionally, display an error message to the user
        },
      });
    }
    onCloseVisiPopup(event: boolean) {
      this.isSyteVisitsPopupVisible = false;
      if (event) this.onRefreshEvent();
    }
     closeDeleteCalloffDialog(): void {
debugger;
        this.isDeleteSnagPopupVisible = false;
      }
    onCloseEditSnagePopup(event: boolean) {
      this.isEditSnagPopupVisible = false;
    }
    onCloseDeleteSnagePopup(event: boolean) {
    }
    combineColumns() {
      // Static columns for plot_ref and house_name
      this.staticColumns = [
        { dataField: 'plot_id', caption: 'plotid' },
        { dataField: 'plot_ref', caption: 'Plot Number' },
        { dataField: 'house_name', caption: 'House Type' }
      ];
    
      // Combine static and dynamic columns
      this.allColumns = [...this.staticColumns, ...this.dynamicColumns];
    }
    // onRowPrepared(e: any): void {
    //   this.showLoadPanel(); // Show the loading indicator at the start
    
    //   try {
    //     if (e.rowType === 'data') {
    //       // Fetch visible columns dynamically
    //       const visibleColumns = e.component.getVisibleColumns();
    
    //       visibleColumns.forEach((column) => {
    //         const columnField = column.dataField;
    //         const property = e.data[columnField];
    //         const cellIndex = column.visibleIndex;
    //         const cellElement = e.rowElement.cells[cellIndex];
    
    //         if (cellElement) {
    //           // Preserve existing classes
    //           const existingClasses = cellElement.className;
    
    //           if (property && typeof property === 'string' && property.includes(';')) {
    //             const [status, callRef, date, priority] = property.split(';');
    
    //             // Define styles for different statuses
    //             const statusStyles: Record<string, string> = {
    //               '0': '#FECACA',
    //               '2': '#c8c8ff',
    //               '4': '#FFFFC8',
    //               '6': '#C8FFC8',
    //               '8': '#64C864',
    //               '9': '#FFC8FF',
    //               '10': '#c8c8ff',
    //               '11': '#85B7F2',
    //               '7': '#c8c8ff',
    //               '5': '#FDC48A',
    //             };
    
    //             // Apply background color
    //             cellElement.style.backgroundColor = statusStyles[status] || '';
    
    //             // Modify content based on status
    //             if (status === '0') {
    //               cellElement.innerHTML = `£${callRef}`;
    //             } else {
    //               cellElement.innerHTML = `${callRef}`;
    
    //               const datePriorityContainer = document.createElement('span');
    //               datePriorityContainer.style.cssText = `
    //                 display: inline-flex;
    //                 align-items: center;
    //                 margin-left: 8px;
    //               `;
    
    //               const dateSpan = document.createElement('span');
    //               dateSpan.textContent = date;
    //               dateSpan.style.cssText = `
    //                 color: #808080;
    //                 font-weight: bold;
    //                 margin-right: 4px;
    //               `;
    //               datePriorityContainer.appendChild(dateSpan);
    
    //               const prioritySpan = document.createElement('span');
    //               prioritySpan.textContent = priority;
    //               prioritySpan.style.cssText = `
    //                 color: white;
    //                 background-color: red;
    //                 padding: 0;
    //                 border-radius: 50%;
    //                 width: 14px;
    //                 height: 14px;
    //                 display: flex;
    //                 align-items: center;
    //                 justify-content: center;
    //                 font-size: 10px;
    //                 font-weight: bold;
    //               `;
    //               datePriorityContainer.appendChild(prioritySpan);
    
    //               cellElement.appendChild(datePriorityContainer);
    //             }
    //           }
    
    //           // Reapply the existing classes
    //           cellElement.className = existingClasses;
    //         }
    //       });
    //     }
    //   } catch (error) {
    //     console.error('Error processing rows:', error);
    //   } finally {
    //     this.loadIndicatorVisible = false; // Hide the loading indicator
    //   }
    // }
    
    onRowPrepared(e: any): void {
      this.showLoadPanel(); // Show the loading indicator at the start
    
      try {
        if (e.rowType === 'data') {
          // Fetch visible columns dynamically
          const visibleColumns = e.component.getVisibleColumns();
    
          visibleColumns.forEach((column) => {
            const columnField = column.dataField;
            const property = e.data[columnField];
            const cellIndex = column.visibleIndex;
            const cellElement = e.rowElement.cells[cellIndex];
    
            if (cellElement) {
              // Preserve existing classes
              const existingClasses = cellElement.className;
    
              if (property && typeof property === 'string' && property.includes(';')) {
                const [status, callRef, date, priority] = property.split(';');
    
                // Define styles for different statuses
                const statusStyles: Record<string, string> = {
                  '0': '#FECACA',
                  '2': '#c8c8ff',
                  '4': '#FFFFC8',
                  '6': '#C8FFC8',
                  '8': '#64C864',
                  '9': '#FFC8FF',
                  '10': '#c8c8ff',
                  '11': '#85B7F2',
                  '7': '#c8c8ff',
                  '5': '#FDC48A',
                };
    
                // Apply background color
                cellElement.style.backgroundColor = statusStyles[status] || '';
    
                // Modify content based on status
                if (status === '0') {
                  cellElement.innerHTML = `£${callRef}`;
                } else {
                  cellElement.innerHTML = `${callRef}`;
    
                  const datePriorityContainer = document.createElement('span');
                  datePriorityContainer.style.cssText = `
                    display: inline-flex;
                    align-items: center;
                    margin-left: 8px;
                  `;
    
                  const dateSpan = document.createElement('span');
                  dateSpan.textContent = date;
                  dateSpan.style.cssText = `
                    color: #808080;
                    font-weight: bold;
                    margin-right: 4px;
                  `;
                  datePriorityContainer.appendChild(dateSpan);
    
                  // Add prioritySpan only if priority is not empty or 0
                  if (priority && priority !== '0') {
                    const prioritySpan = document.createElement('span');
                    prioritySpan.textContent = priority;
                    prioritySpan.style.cssText = `
                      color: white;
                      background-color: red;
                      padding: 0;
                      border-radius: 50%;
                      width: 14px;
                      height: 14px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      font-size: 10px;
                      font-weight: bold;
                    `;
                    datePriorityContainer.appendChild(prioritySpan);
                  }
    
                  cellElement.appendChild(datePriorityContainer);
                }
              }
    
              // Reapply the existing classes
              cellElement.className = existingClasses;
            }
          });
        }
      } catch (error) {
        console.error('Error processing rows:', error);
      } finally {
        this.loadIndicatorVisible = false; // Hide the loading indicator
      }
    }

    onContextMenuItemClick(event: any): void {
     ;
      const action = event.itemData.text;
      console.log(event, "action");
      if (action === 'Add New Plot') {
        this.ShowAddNewPlot(event)
        this.IsEdit = false;
      }
      else if (action === 'Edit Plot') {
        this.ShowAddNewPlot(event)
        this.IsEdit = true;
      }
      else if (action === 'Delete Plot') {
        // this.ShowDeletePlot(event)
        this.ShowDeletePlot(event, this.loadOptions);

      }
      else if (action === 'Add Snag') {
        this.ShowAddSnagCalloff(event)
      }
      else if (action === 'Edit Colors') {
        this.showCalloffColors(event)
      }
      // else if(action ==='Edit Colors'){
      //     this.ShowEditColors()
      // }
      else if (action === 'Audit Log') {
        this.ShowAuditLogCalloff(event)
      }
      else if (action === 'Add Reminder') {
        this.ShowAddReminder()
      }
      else if(action === 'Edit Call off' ){
       
       const g =  event;
        this.showEditCalloff();
      }
      else if(action === 'Add Edit Note' ){
        this.ShowAddEditNote(event);

      }
      else if(action === 'Create Call off' ){
         this.showAddCalloff();
      }

      
    }
  
    closeAuditLogCalloff() {
      this.isShowAuditLogCalloffpopupVisible = false;
    }
    closeAddReminder(){
      this.isShowCreateReminderpopupVisible = false;
    }
 
    // onContextMenuPreparing(e: any): void {
    //   // Ensure the event and dataGrid are valid
    //   if (!e || !e.event || !this.dataGrid || !this.dataGrid.instance) {
    //     return;
    //   }
    //
    //   // Check if the right-click occurred inside the MainGrid
    //   const isInsideMainGrid = (e.event.target as HTMLElement).closest('.dx-datagrid');
    
    //   if (!isInsideMainGrid) {
    //     this.isDisabledMenu =false;
    //     // Prevent context menu if clicked outside the MainGrid
    //     this.isContextMenuVisible = false;
    //     e.event.cancel = true;
    //     return;
    //   }
      
    //   // Proceed only if the right-clicked row is a data row
    //   if (e.row && e.row.rowType === 'data') {
    //     const cellValue = e.row.data[e.column.dataField];
    //     const plotColumns = ['house_name', 'plot_ref'];
    //     this.isDisabledMenu =true;
    //     // If the cell is empty, hide the context menu
    //     if (!cellValue || cellValue.toString().trim() === '') {
    //       this.isContextMenuVisible = false;
    //       this.isDisabledMenu =false;
    //       e.event.cancel = true;
    //       return;
    //     }
    
    //     // Dynamically set context menu items based on the cell value
    //     if (cellValue.toString().startsWith('0')) {
    //       this.isDisabledMenu =true;
    //       this.contextMenuItems = this.zeroStartMenuItems;
    //     } else if (plotColumns.includes(e.column.dataField)) {
    //       this.contextMenuItems = this.contextMenuForPlot;
    //     } else {
    //       this.isDisabledMenu =true;
    //       this.contextMenuItems = this.contextMenuForOtherColumns;
    //     }
    
    //     // Show context menu at the clicked position
    //     this.contextMenuTarget = e.event.target;
    //     e.event.preventDefault();
    //     this.isContextMenuVisible = true;
    //   } else {
    //     // Hide the context menu if not clicked on a data row
    //     this.isContextMenuVisible = false;
    //     e.event.cancel = true;
    //   }
    // }
   
    
   
    contextMenuPosition: any = {
      at: 'left top',
      my: 'left top',
      of: null,
    };
    

    onContextMenuPreparing(e: any): void {
      // Only proceed if it's a data row
      if (e.row && e.row.rowType === 'data') {
        const rowData = e.row.data;
        const cellValue = rowData[e.column.dataField];
  
        // 1. If the cell is empty or whitespace, do not show any context menu
        if (!cellValue || !cellValue.toString().trim()) {
          e.cancel = true;
          return;
        }
  
        // 2. If the cell's value starts with '0'
        if (cellValue.toString().startsWith('0')) {
          // Build dynamic menu passing rowData
          e.items = [
            {
              text: 'Create Call Off',
              icon: 'add',
              onItemClick: () => this.AddEditCalloff(rowData),
            },
            {
              text: 'Add Reminder',
              icon: 'bell',
              onItemClick: () => this.AddReminder(rowData),
            },
          ];
          return;
        }
  
        // 3. If the column is 'house_name' or 'plot_ref'
        if (e.column.dataField === 'house_name' || e.column.dataField === 'plot_ref') {
          e.items = [
            {
              text: 'Add New Plot',
              icon: 'addtableheader',
              onItemClick: () => this.ShowAddNewPlot(rowData),
            },
            {
              text: 'Edit Plot',
              icon: 'edittableheader',
              onItemClick: () => this.ShowEditPlot(rowData),
            },
            {
              text: 'Delete Plot',
              icon: 'trash',
              onItemClick: () => this.ShowDeletePlot(rowData,this.loadOptions),
            },
            {
              text: 'Add Snag',
              icon: 'add',
              onItemClick: () => this.ShowAddSnagCalloff(rowData),
            },
            {
              text: 'Edit Colors',
              icon: 'palette',
              onItemClick: () => this.showCalloffColors(rowData),
            },
            {
              text: 'Audit Log',
              icon: 'info',
              onItemClick: () => this.ShowAuditLogCalloff(rowData),
            },
          ];
          return;
        }
  
        // 4. Otherwise, show some other menu
        e.items = [
          {
            text: 'Edit Call off',
            icon: 'info',
            onItemClick: () => this.AddEditCalloff(rowData),
          },
          {
            text: 'Add Reminder',
            icon: 'bell',
            onItemClick: () => this.AddReminder(rowData),
          },
          {
            text: 'Add Edit Note',
            icon: 'add',
            onItemClick: () => this.ShowAddEditNote(rowData),
          },
        ];
      } else {
        // Hide menu if not a data row
        e.cancel = true;
      }
    }
  
    // ================
    // Context Menu Handlers
    // ================
    AddEditCalloff(selectedRow: any): void {
      // Here you have full row data
     
      if (selectedRow && selectedRow.plotid) {

      this.plotId=  selectedRow.plotid

        this.isShowEditCalloffpopupVisible= true;
      }
      console.log('Editing call off for row:', selectedRow);
      // Implement your logic, e.g. show popup
    }
  
    AddReminder(selectedRow: any): void {
      console.log('Adding reminder for row:', selectedRow);
      // Implement your logic
    }
  
    ShowAddEditNote(selectedRow: any): void {
   

      console.log('Add/Edit note for row:', selectedRow);
      // Implement your logic
    }
  
    ShowAddNewPlot(selectedRow: any): void {
      this.plotData.plotid=selectedRow.plotid;
      // this.plotData.plotref=selectedRow.plot_ref;
      this.plotData.IsEdit =false;
      this.plotData.siteId= this.siteId;
      this.isShowAddNewPlotPopupVisible=true;
    }
  
    ShowEditPlot(selectedRow: any): void {
      if (selectedRow && selectedRow.plotid) {
        this.plotData.plotid=selectedRow.plotid
        this.plotData.plotref=selectedRow.plot_ref;
        this.plotData.IsEdit =true;
        this.plotData.siteId= this.siteId;
      this.isShowAddNewPlotPopupVisible=true;
      }
    }
  
    ShowDeletePlot(selectedRow: any, loadOptions: any): void {
      this.message.confirm(
        'Are you sure you want to delete this Plot?',
        '',
        (result: boolean) => {
          if (result) {
            debugger;
            this.plotData.plotid = selectedRow.plotid;
            this.plotData.plotref = selectedRow.plot_ref;
    
            console.log('Deleting plot for row:', selectedRow);
    
            // Call the delete method
            this.DeletePlot(this.plotData.plotid, loadOptions);
          }
        }
      );
    }
  


    private clearAllSelections(gridInstance: any): void {
      const highlightedCells = gridInstance.element().querySelectorAll('.cell-selected');
      highlightedCells.forEach((cell: Element) => {
        cell.classList.remove('cell-selected');
      });
      // Also clear your data array if you want an empty slate
      this.data = [];
    }
    onCellContextMenu(e: any): void {
     
      if (e.rowType !== 'data') {
        return;
      }
    
      const allowedColumns = ['house_name', 'plot_ref'];  // Allowed columns for context menu
    
      if (allowedColumns.includes(e.column.dataField)) {
        e.event.preventDefault();  // Prevent default browser context menu
    
        const cellData = e.data;  // Access the entire row data
        const applicatorId = +cellData.ownerId;  // Assuming ownerId is part of the data
    
        // this.selectedApplicator = this.applicators.find((x) => x.id === applicatorId);
        // const canAddNewCallOff = this.checkOverlappingAppointments(cellData.startDate, cellData.endDate, applicatorId);
    
        // Define context menu items
        // this.contextMenuItems = [
        //   {
        //     text: 'Schedule Call Off',
        //     onItemClick: () => this.showPopupForAddNewTask(canAddNewCallOff),
        //   },
        //   {
        //     text: 'Schedule In Office',
        //     onItemClick: () => this.openInOfficeDialog(cellData.startDate, [applicatorId]),
        //   },
        //   {
        //     text: 'Schedule Unavailable',
        //     onItemClick: () => this.openUnavailableDialog(cellData.startDate, [applicatorId]),
        //   },
        //   {
        //     text: 'Go to Today',
        //     onItemClick: () => {
        //       this.currentDate = new Date();
        //     },
        //   },
        // ];
    
        // Show context menu at the clicked position
        this.contextMenuTarget = e.event.target;
        this.isContextMenuVisible = true;
      } else {
        this.isContextMenuVisible = false;  // Hide menu if clicked outside allowed columns
      }
    }
    
    
    
    selectTab(tab: { label: string; content: string }) {
      this.activeTab = tab;
    }
    getCellClass(value: string | number): string {
      if (typeof value === 'string' && value.includes('/')) {
        return 'blue-cell';
      }
      
      if (typeof value === 'string' && value.startsWith('£')) {
        const numericValue = parseFloat(value.replace('£', ''));
        if (numericValue > 50) return 'red-cell';
        if (numericValue > 20) return 'green-cell';
      }
    
      return 'default-cell';
    }
    listSelectionChanged = (e) => {
        this.currentCustomer = e.addedItems[0];
        // console.log(this.currentCustomer, "this.currentCustomer");
        this.GetSiteDetails(this.currentCustomer.customer_id.toString());
    };
    extractSecondValue(displayValue: string | null | undefined): string | null {
      if (typeof displayValue === 'undefined' || displayValue === null || displayValue.startsWith('0;')) {
        return null;
      }
      const parts = displayValue.split(';');
      return parts.length > 1 ? parts[1] : null;
    }
    getStatus(displayValue: string | null | undefined): string | null {
      if (typeof displayValue === 'undefined' || displayValue === null || displayValue.trim() === '') {
        return null;
      }
      const parts = displayValue.split(';');
      return parts.length > 0 ? parts[0] : null;
    }
    ngAfterViewInit(){
      const dataGridElement = this.dataGrid.instance.element();
      dataGridElement.addEventListener("touchmove", (args:any)=>{
        const event=args.touches[0],
        element = document.elementFromPoint(event.clientX, event.clientY),
        cellInfo = this.cellInfos.filter((x:any)=>x.cellElement === element)[0];
        if(cellInfo){
          this.selectedRange.endRowIndex = cellInfo.rowIndex;
          this.selectedRange.endColumnIndex = cellInfo.columnIndex;
          this.showSelection(this.dataGrid.instance, this.selectedRange);  
        }
      });
    }
    getStatusDescription(status: number): string {
      switch (status) {
        case 0:
          return '*UnAssigned*';
        case 2:
          return 'Unauthorised';
        case 4:
          return 'UnAssigned';
          case 5:
            return 'Reminder';
        case 6:
          return 'Assigned';
        case 7:
          return 'Part Assigned';
        case 8:
          return 'Confirmed';
        case 9:
          return 'Part Complete';
        case 10:
          return 'Complete';
        case 11:
          return 'Complete (Split)';
        default:
          return 'Unknown'; // Default case
      }
    }
    getPopupBackgroundColor(): string {
      if (this.CalloffDataSource && this.CalloffDataSource.length > 0) {
      switch (this.CalloffDataSource[0]?.status) {
        case 0:
          return '#FFC8C8';
          case 2:
            return '#C8FFC8';
            case 4:
              return '#FFFFC8';
              case 5:
                return '#FDC48A';
                case 6:
                  return '#C8FFC8';
                  case 7:
                    return '#C8FFC8';
                    case 8:
                      return '#64C864';
                      case 9:
                        return '#FFC8FF';
        case 10:
          return '#C8C8FF';
        case 11:
          return '#85B7F2';
        default:
          // return 'white'; // Default color
          return 'green'; // Default color

      }
    }
  }
  ShowCustomer(){
    this.loadCustemerVisible = true;  
  }
  // onCellClick(e: CellClickEvent): void {
  //   // Only respond to data rows
  //   if (e.rowType !== 'data') return;
  
  //   // We skip highlighting if the user clicked in 'plot_ref' or 'house_name' columns
  //   if (e.column.dataField === 'plot_ref' || e.column.dataField === 'house_name') {
  //     return;
  //   }
  
  //   // If the cell is not empty, check its displayValue
  //   if (e.displayValue !== undefined) {
  
  //     // Optional status logic
  //     this.status = this.getStatus(e.displayValue);
  //     if (this.status !== '0') {
  //       const cellValue = this.extractSecondValue(e.displayValue);
  //       this.GetCalloffDetails(cellValue);
  //       console.log(this.CalloffDataSource, 'this.CalloffDataSource');
  
  //       this.popupData = {
  //         Callref: this.CalloffDataSource[0]?.callref,
  //         plot_description: this.CalloffDataSource[0]?.plot_description,
  //         service_description: this.CalloffDataSource[0]?.service_description,
  //         datescheduled: this.CalloffDataSource[0]?.formatteddatescheduled,
  //         Assinto: this.CalloffDataSource[0]?.staff,
  //         status: this.CalloffDataSource[0]?.status,
  //       };
  //       this.isPopupVisible = true;
  //     }
  
  //     // Handle selection logic
  //     if (e.event && e.event.ctrlKey && !e.event.shiftKey) {
  //       // Ctrl + Click toggles selection on a single cell
  //       const cellElement = e.cellElement;
  //       if (cellElement.classList.contains('cell-selected')) {
  //         cellElement.classList.remove('cell-selected');
  //         // Remove from your 'data' array if you track it
  //         this.data = this.data.filter(
  //           (item) => !(item.rowIndex === e.rowIndex && item.columnIndex === e.columnIndex)
  //         );
  //       } else {
  //         cellElement.classList.add('cell-selected');
  //         // Optionally track in your data array
  //         this.data.push({
  //           rowIndex: e.rowIndex,
  //           columnIndex: e.columnIndex,
  //           cellValue: e.displayValue  // if your interface requires cellValue
  //         });
  //       }
  //     } else if (e.event && !e.event.ctrlKey && e.event.shiftKey) {
  //       // Shift + Click selects a rectangular range
  //       this.shiftSelectRange.endRowIndex = e.rowIndex;
  //       this.shiftSelectRange.endColumnIndex = e.columnIndex;
  //       this.showSelection(e.component, this.shiftSelectRange);
  //     } else {
  //       // Single Click: highlight ALL matching cells
  
  //       const clickedValue = e.displayValue;
  //       // 1. Clear all existing selections
  //       this.clearAllSelections(e.component);
  
  //       // 2. Loop through each visible row/column & compare cellValue
  //       const rows = e.component.getVisibleRows();         // array of row objects
  //       const columns = e.component.getVisibleColumns();   // array of column objects
  
  //       rows.forEach((row, rowIndex) => {
  //         columns.forEach((col, colIndex) => {
  //           const cellVal = e.component.cellValue(rowIndex, colIndex); // actual cell value
  //           if (cellVal === clickedValue) {
  //             // highlight the cell
  //             const cellElement = e.component.getCellElement(rowIndex, colIndex);
  //             if (cellElement) {
  //               cellElement.classList.add('cell-selected');
  
  //               // optionally track in your 'data' array
  //               this.data.push({
  //                 rowIndex,
  //                 columnIndex: colIndex,
  //                 cellValue: cellVal, // if your interface requires cellValue
  //               });
  //             }
  //           }
  //         });
  //       });
  //     }
  //   }
  // }
  
  
  // onCellContextMenu(e: any): void {
  //   if (e.rowType !== 'data') {
  //     return;
  //   }
  //
  //   // Define allowed columns for the context menu
  //   const allowedColumns = ['house_name', 'plot_ref'];
  
  //   if (allowedColumns.includes(e.column.dataField)) {
  //     e.event.preventDefault();  // Prevent the default context menu
  
  //     // Set the target and show the custom context menu
  //     this.contextMenuTarget = e.event.target;
  //     this.isContextMenuVisible = true;
  //   } else {
  //     // Hide the context menu for other columns
  //     this.isContextMenuVisible = false;
  //   }
  // }

 
  onShowingToolTip(){

  }
  onCellClick(e: CellClickEvent): void {
    // Only respond to data rows (skip header, group, etc.)
    if (e.rowType !== 'data') {
      return;
    }
  
    // Cast the column to 'any' to access the 'command' property
    const column = e.column as any;
  
    // If this column is a DevExtreme command column (select, edit, etc.), skip it
    if (column.command) {
      return;
    }
  
    // If there's no dataField, it's likely an unbound or command column; skip it
    if (!column.dataField) {
      return;
    }
  
    // If cell value is undefined, null, or empty, do nothing
    if (
      e.displayValue === undefined ||
      e.displayValue === null ||
      e.displayValue.toString().trim() === ''
    ) {
      return;
    }
  
    // Check if the cell value starts with '0' (e.g., "0;1.85")
    // if (e.displayValue.toString().trim().startsWith('0')) {
    //   return; // Skip highlighting for values starting with '0'
    // }
    if(e.column.dataField ==="house_name" || e.column.dataField === "plot_ref" || e.column.dataField ==="plot_id")
          return;
    // ------------------------------------------------
    // (Optional) Your existing status/popup logic
    // ------------------------------------------------
    // Example: parse "status;callRef;date;priority" from displayValue
    this.status = this.getStatus(e.displayValue);
    if (this.status !== '0') {
      const cellValue = this.extractSecondValue(e.displayValue);
      this.GetCalloffDetails(cellValue);
      this.popupData = {
        Callref: this.CalloffDataSource[0]?.callref,
        plot_description: this.CalloffDataSource[0]?.plot_description,
        service_description: this.CalloffDataSource[0]?.service_description,
        datescheduled: this.CalloffDataSource[0]?.formatteddatescheduled,
        Assinto: this.CalloffDataSource[0]?.staff,
        status: this.CalloffDataSource[0]?.status,
      };
      // this.isPopupVisible = true;
      this.isDoubleClickPopupVisible = true;
    }
  
    // ------------------------------------------------
    // Highlight / selection logic
    // ------------------------------------------------
    // SHIFT+CLICK => select a range
    if (e.event && e.event.shiftKey && !e.event.ctrlKey) {
      this.shiftSelectRange.endRowIndex = e.rowIndex;
      this.shiftSelectRange.endColumnIndex = e.columnIndex;
      this.showSelection(e.component, this.shiftSelectRange);
      return;
    }
  
    // CTRL+CLICK => toggle highlight on single cell and clear other highlights with the same content
    if (e.event && e.event.ctrlKey && !e.event.shiftKey) {
      const clickedValue = e.displayValue;
  
      // Check if the clicked cell is already highlighted
      const isCellAlreadySelected = this.data.some(
        (item) =>
          item.rowIndex === e.rowIndex && item.columnIndex === e.columnIndex
      );
  
      if (isCellAlreadySelected) {
        // If the cell is already selected, clear its highlight
        e.cellElement.classList.remove('cell-selected');
        this.data = this.data.filter(
          (item) =>
            !(item.rowIndex === e.rowIndex && item.columnIndex === e.columnIndex)
        );
      } else {
        // Clear all other highlights with the same content
        this.clearAllSelections(e.component);
        this.data = this.data.filter((item) => item.cellValue !== clickedValue);
  
        // Highlight the clicked cell
        e.cellElement.classList.add('cell-selected');
        this.data.push({
          rowIndex: e.rowIndex,
          columnIndex: e.columnIndex,
          cellValue: clickedValue,
        });
      }
      return;
    }
  
    // SINGLE CLICK => highlight ALL cells with the same value
    const clickedValue = e.displayValue;
  
    // Check if the clicked cell is already highlighted
    const isCellAlreadySelected = this.data.some(
      (item) =>
        item.rowIndex === e.rowIndex && item.columnIndex === e.columnIndex
    );
  
    if (isCellAlreadySelected) {
      // If the cell is already selected, clear ALL highlights
      this.clearAllSelections(e.component);
      this.data = []; // Clear the data array
      return;
    }
  
    // 1) Clear all existing highlights
    this.clearAllSelections(e.component);
  
    // 2) Get all visible rows & columns (filter out command columns)
    const rows = e.component.getVisibleRows();
    const columns = e.component
      .getVisibleColumns()
      .filter((col) => !(col as any).command && col.dataField);
  
    // 3) Loop to find matching cells by `clickedValue`
    rows.forEach((row, rowIndex) => {
      const rowData = row.data;
      columns.forEach((col, colIndex) => {
        const dataField = col.dataField;
        const cellVal = rowData ? rowData[dataField] : undefined;
  
        // Skip if the cell value is empty or starts with '0'
        if (
          cellVal === undefined ||
          cellVal === null ||
          cellVal.toString().trim() === ''
          // cellVal.toString().trim().startsWith('0')
        ) {
          return;
        }
  
        if (cellVal === clickedValue) {
          const cellElement = e.component.getCellElement(rowIndex, colIndex);
          if (cellElement) {
            cellElement.classList.add('cell-selected');
            // Optionally track in your data array
            this.data.push({
              rowIndex,
              columnIndex: colIndex,
              cellValue: cellVal,
            });
          }
        }
      });
    });
  }
  showTooltip(event: any) {

    this.selectedRowData = {
      calloffRef: '64447',
      plots: 'Plots: 7, 8, 9, 12',
      services: 'Garage Door Det, Internal Frames, Part-L Skirtings, Sanitary, Tiled - Vinyl Floors.',
      scheduledDate: '16/11/2021',
      assignedTo: 'Dan Mckinnon, Neil Mckinnon',
      status: 'Complete'
    };
  
    // this.selectedRowData = event.data;
  
    // Generate a unique ID for the clicked cell
    const uniqueId = 'cell-' + new Date().getTime();
  
    // Assign the ID to the clicked cell
    event.event.target.id = uniqueId;
  
    // Set the tooltip target using the unique ID as a CSS selector
    this.tooltipTarget = `#${uniqueId}`;
    this.tooltipVisible = true;
  }
  // onCellClick(e: CellClickEvent): void {
  //   if (e && e.cellElement && e.value) {
  //     this.showTooltip(e);
  //     // this.selectedRowData = e.data;
  //     // this.tooltipTarget = e.event.target;
  //     // this.tooltipVisible = true;
  //     // this.tooltipTarget = e.cellElement;  // Set the clicked cell as the tooltip target
  //     // this.tooltipContent = e.value; 
  //     //;
  //       //      this.popupData = {
  //       //   Callref: this.CalloffDataSource[0]?.callref,
  //       //   plot_description: this.CalloffDataSource[0]?.plot_description,
  //       //   service_description: this.CalloffDataSource[0]?.service_description,
  //       //   datescheduled: this.CalloffDataSource[0]?.formatteddatescheduled,
  //       //   Assinto: this.CalloffDataSource[0]?.staff,
  //       //   status: this.CalloffDataSource[0]?.status,
  //       // };
  //       // this.tooltipContent = this.popupData; 
  //     // this.isTooltipVisible = true;            // Show the tooltip
  //   }
  //   // ------------------
  //   this.clearAllSelections(e.component);
  //   //;
  //   if(e.column.dataField ==="house_name" || e.column.dataField === "plot_ref" )
  //     return;
  //   if (e.rowType !== "data") return;
  
  //   const clickedValue = e.displayValue;
  
  //   if (this.isValidCell(clickedValue)) {
  //     const isAlreadySelected = this.isValueSelected(clickedValue);
  
  //     if (isAlreadySelected) {
  //       this.deselectCellsWithValue(e.component, clickedValue);
  //     } else {
  //       this.selectCellsWithSameValue(e.component, clickedValue);
  //     }
  //   }
  // }
  isValidCell(value: any): boolean {
    //;
    if (value === null || value === undefined || value.toString().trim() === "" || value.toString().trim().startsWith("0")) {
      return false; // Reject empty or whitespace-only content
    }
  
    // Reject values starting with the pound sign (£)
    return !value.toString().trim().startsWith("£");
  }
  /**
   * Checks if any cell with the given value is already selected
   */
  isValueSelected(value: any): boolean {
    return this.data.some((item) => item.cellValue === value);
  }
  

  
  /**
   * Selects all cells in the grid that have the same value
   */
  selectCellsWithSameValue(component: any, value: any): void {
    const rows = component.getVisibleRows();
  
    rows.forEach((row, rowIndex) => {
      row.cells.forEach((cell, columnIndex) => {
        if (cell.value === value) {
          const cellElement = component.getCellElement(rowIndex, columnIndex);
          if (cellElement && !cellElement.classList.contains("cell-selected")) {
            cellElement.classList.add("cell-selected");
            this.data.push({
              rowIndex,
              columnIndex,
              cellValue: value
            });
          }
        }
      });
    });
  }
  
  
  foreachRange(selectedRange: any, component: any, func: (rowIndex: number, columnIndex: number) => void): void {
    if (selectedRange.startRowIndex >= 0) {
      const minRowIndex = Math.min(selectedRange.startRowIndex, selectedRange.endRowIndex);
      const maxRowIndex = Math.max(selectedRange.startRowIndex, selectedRange.endRowIndex);
      const minColumnIndex = Math.min(selectedRange.startColumnIndex, selectedRange.endColumnIndex);
      const maxColumnIndex = Math.max(selectedRange.startColumnIndex, selectedRange.endColumnIndex);
  
      for (let rowIndex = minRowIndex; rowIndex <= maxRowIndex; rowIndex++) {
        for (let columnIndex = minColumnIndex; columnIndex <= maxColumnIndex; columnIndex++) {
          func(rowIndex, columnIndex);
        }
      }
    }
  }
  
    deselectCellsWithValue(component: any, value: any): void {
      const rows = component.getVisibleRows();
    
      rows.forEach((row, rowIndex) => {
        row.cells.forEach((cell, columnIndex) => {
          if (cell.value === value) {
            const cellElement = component.getCellElement(rowIndex, columnIndex);
            if (cellElement && cellElement.classList.contains("cell-selected")) {
              cellElement.classList.remove("cell-selected");
            }
          }
        });
      });
    
      // Remove deselected cells from the data array
      this.data = this.data.filter(item => item.cellValue !== value);
    }
    getCellValue(info:any){
      return this.dataGrid.instance.cellValue(info.rowIndex, info.columnIndex);
    }
    getCustomer(event?: LazyLoadEvent) {
      if (this.primengTableHelper.shouldResetPaging(event)) {
        this.paginator.changePage(0);
        if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
          return;
        }
      }}
      showSelection(component: any, selectedRange: SelectedRange): void {
        if (!component) return; // Guard clause for safety
      
        // Step 1: Clear all previous selections
        this.clearAllSelections(component);
      
        // Step 2: Highlight the new selection
        this.foreachRange(selectedRange, component, (rowIndex: number, columnIndex: number) => {
          const cellElement = component.getCellElement(rowIndex, columnIndex);
          if (cellElement) {
            cellElement.classList.add("cell-selected");
      
            // Optional: Track selected cells
            const cellValue = component.getVisibleRows()[rowIndex]?.cells[columnIndex]?.value;
            if (cellValue !== undefined) {
              this.data.push({ rowIndex, columnIndex, cellValue });
            }
          }
        });
      }
      // clearAllSelections(component: any): void {
      //   // Remove the 'cell-selected' class from all previously selected cells
      //   const selectedCells = component.element().querySelectorAll(".cell-selected");
      //   selectedCells.forEach((cell: Element) => {
      //     cell.classList.remove("cell-selected");
      //   });
      
      //   // Clear the data array tracking selected cells
      //   this.data = [];
      // }
      // private clearAllSelections(component: any): void {
      //   // Remove 'cell-selected' from all previously selected cells
      //   const selectedCells = component.element().querySelectorAll('.cell-selected');
      //   selectedCells.forEach((cellElement: Element) => {
      //     cellElement.classList.remove('cell-selected');
      //   });
      
      //   // Clear your data array
      //   this.data = [];
      // }
      
    onContentReady(e:ContentReadyEvent){
      this.data = [];
    }
     onCellPrepared(e: CellPreparedEvent): void {
      if (e.rowType === 'data' && this.selectedCell) {
        if (
          e.rowIndex === this.selectedCell.rowIndex &&
          e.columnIndex === this.selectedCell.columnIndex
        ) {
          // Check if cellElement is valid
          if (e.cellElement) {
            // Add the CSS class to highlight the selected cell
            e.cellElement.classList.add('cell-selected');
          }
        } else {
          if (e.cellElement) {
            // Remove the class from non-selected cells
            e.cellElement.classList.remove('cell-selected');
          }
        }
      }}
   

  
  //   onCellPrepared(event: any) {
  //     if (event.rowType === 'data' && event.column.dataField !== 'plot_ref') {
  //         const cellValue = this.extractSecondValue(event.displayValue);
  //         if (cellValue === this.highlightedValue) {
  //             event.cellElement.style.backgroundColor = 'red';
  //             event.cellElement.textContent = 'Selected';
  //         } else {
  //             event.cellElement.style.backgroundColor = '';
  //             event.cellElement.textContent = event.text || '';
  //         }
  //     }
  // }

      // handleCellClick(event: any): void {
      //   this.popupData = {
      //     column: event.column.dataField,
      //     row: event.data2,
      //     value: event.value,
      //   };
      //   this.isPopupVisible = true;
      // }
    GetSiteDetails(siteid: string) {
        this._EditSiteAppServiceProxy
            .GetSiteDetails(siteid)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.gridDataSource = itemsArray.map((item) => item.site);
                    console.log(this.gridDataSource, "this.gridDataSource55");
                    if (this.gridDataSource[0]?.disabled === 'True') {
                      this.isDisabled = true;
                      this.buttonText = 'Disable NO ON';
                    }
                    else {
                      this.isDisabled = false;
                      this.buttonText = 'Disable NO OFF';
                    }
                    this.callOffData  = {
                      date: new Date(),
                      staffId: 1,
                      site: '',
                      endDate: new Date(),
                      typeId: 1,
                      startDate: new Date(),
                      datescheduled: DateTime.fromJSDate(new Date()),
                      callRef: 7970,
                      jobNotes: '',
                      noOfStaff: 1,
                      requestBy: '',
                      otherJobs: '',
                      otherPrice: 0,
                      percentageOfDay: 0,
                      fitToCancellation: false,
                      duration: 0,
                      colors: '',
                      title: '',
                      hideSiteNotes: false,
                      plots: '',
                      hideSpecificationNotes: false,
                      applicatorPrice: 0,
                      am: false,
                      status: 1,
                      notes: '',
                      start_time: 0,
                      siteId: '',
                      index_staff_qty:0,
                      requestedBy:'',
                      sitetext:'Avant',
                      job_notes:'',
                      next_available:'',
                      customerName:'',
                      address:'',
                      Reason:'',
                      plot_description:'',
                      description:'',
                      notesprice:0,
                    };
                   
                    this.callOffData.siteId =this.siteId;
                    this.callOffData.sitetext =this.gridDataSource[0]?.site_name?.trim();
                    this.callOffData.customerName =this.gridDataSource[0]?.company?.trim();
                    this.callOffData.noOfStaff=1;
                    this.callOffData.address=this.gridDataSource[0]?.site_address_2?.trim() + '  '+ this.gridDataSource[0]?.site_address_3?.trim();
                    this.tabs = [
                    { label: 'Original',content: this.gridDataSource[0]?.notes_internal,},
                    { label: 'Pre Plaster',content: this.gridDataSource[0]?.notes_preplaster,},
                    { label: 'Ext Frames',content: this.gridDataSource[0]?.notes_ext_frames,},
                    { label: 'Int Frames',content: this.gridDataSource[0]?.notes_int_frames,},
                    { label: 'Sanitary',content: this.gridDataSource[0]?.notes_Sanitary,},
                    { label: 'Part L Skirt',content: this.gridDataSource[0]?.notes_part_skiting,},
                  ];
                   this.activeTab = this.tabs[0];
               
                this.siteName=this.gridDataSource[0]?.site_name?.trim()
                    this.dataSource2 = new DataSource({
                        store: new ArrayStore({
                            data: this.gridDataSource,
                            key: "siteid",
                        }),
                    });
                },
            });
    }
    GetSiteContact(siteid: string) {
      this._EditSiteAppServiceProxy
          .GetSiteContact(siteid)
          .pipe()
          .subscribe({
              next: (response) => {
                  const itemsArray = response.body.result.items;
                  // console.log(itemsArray, "itemsArrayGetSiteContact");
                  this.SiteContactDataSource = itemsArray.map((item) => item.site_Contact);
                  // console.log(this.SiteContactDataSource, "this.SiteContactDataSource");
              },
          });
  }
DeletePlot(plotId: string, loadOptions: any): void {
  debugger
  this._EditSiteAppServiceProxy
    .DeletePlot(plotId)
    .pipe()
    .subscribe({
      next: (response) => {
        if (response?.success) {
          console.log(response,'response');
          this._schedulerCommand.ShowMessage('Plot deleted successfully.', MessagesTypes.success);
debugger
          // Reload the data grid after successful deletion
       
        } else {
          console.log(response,'response');
          console.error('Failed to delete plot:', response?.error);
          this.fetchData(loadOptions).then(() => {
            console.log('Data grid refreshed successfully after deletion.');
          }).catch((error) => {
            console.error('Failed to refresh data grid:', error);
            this._schedulerCommand.ShowMessage('Failed to refresh data grid.', MessagesTypes.error);
          });
          // this._schedulerCommand.ShowMessage('Failed to delete plot.', MessagesTypes.error);
          // this.MainGridDataSource = this.MainGridDataSource.filter((item: any) => item.plotid !== plotId);
          // this.MainGridDataSource..items  = this.MainGridDataSource.data.filter((item: any) => item.plotid !== plotId);
          debugger
          this.fetchData(loadOptions)
          .then(() => {
            console.log('Data grid refreshed successfully after deletion.');
          })
          .catch((error) => {
            console.error('Failed to refresh data grid:', error);
            this._schedulerCommand.ShowMessage('Failed to refresh data grid.', MessagesTypes.error);
          });
        }
      },
      error: (error) => {
        console.error('Error deleting plot:', error);
        this._schedulerCommand.ShowMessage('An error occurred while deleting the plot.', MessagesTypes.error);
      },
    });
}

  getDisabledOnOffStatus(siteid: string) {
    this._EditSiteAppServiceProxy
        .getDisabledOnOffStatus(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                // console.log(itemsArray, "itemsArrayGetSiteContact");
                // console.log(itemsArray, "this.Sitedfgdfgdg");

                // this.SiteContactDataSource 
                // const Disable = itemsArray.map((item) => item);
            },
        });
}
  onShown() {
    setTimeout(() => {
      this.loadingVisible = false;
    }, 3000);
  }

  onHidden() {
     
  }

  showLoadPanel() {
    this.loadingVisible = true;
  }
  hideLoadPanel() {
    this.loadingVisible = false;
  }
  GetCallOffEdit(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetCallOffEdit(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                console.log(itemsArray, "GetCallOffEdit");
                this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
                console.log(this.CalloffEditDataSource, "this.CalloffEditDataSource");
            },
        });
  }
  GetCallOffDelete(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetCallOffDelete(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                console.log(itemsArray, "GetCallOffDelete");
                this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
                console.log(this.CalloffEditDataSource, "this.CalloffDeleteDataSource");
            },
        });
  }
     
 
  GetGridDetails(siteId: string): void {
    this.loadIndicatorVisible = true;
  
    this._EditSiteAppServiceProxy
      .GetGridDetails(siteId)
      .pipe()
      .subscribe({
        next: (response) => {
          // const itemsArray = response.body.result;
          this.GdataSource = new DataSource({
            store: new ArrayStore({
              data: response.body.result,
              key: "plot_ref",
            }),
            paginate: true,
            pageSize: 10,
          });
        },
        error: (err) => {
          console.error('Error loading grid data:', err);
        },
        complete: () => {
          this.loadIndicatorVisible = false;
        },
      });
  }
GetGridDetailsPaging(siteId: string, strpageNumber: string, strpageSize: string): void {
    this.loadIndicatorVisible = true;

    this._EditSiteAppServiceProxy
        .GetGridDetailsPaging(siteId, strpageNumber, strpageSize)
        .pipe()
        .subscribe({
            next: (response: any) => {
                console.log(response, 'Full Response');

                // Access the nested data properly
                const itemsArray = response?.body?.result?.data;
                console.log(itemsArray, 'itemsArray Data Source');

                if (Array.isArray(itemsArray)) {
                    // Map the data dynamically
                    // this.MainGridDataSource = itemsArray.map((item) => this.mapItem(item));
                    console.log(this.MainGridDataSource, 'Mapped Data Source');
                } else {
                    console.error('Invalid data structure:', response);
                    // this.MainGridDataSource = []; // Fallback to an empty data source
                }
            },
            error: (err) => {
                console.error('Error fetching grid details:', err);
            },
            complete: () => {
                this.loadIndicatorVisible = false;
            },
        });
}

 

// Helper method to map individual items dynamically
private mapItem(item: any): any {
    const mappedItem: any = {};

    // Iterate over keys and process values
    Object.keys(item).forEach((key) => {
        mappedItem[key] = typeof item[key] === 'string' ? item[key].trim() : item[key];
    });

    return mappedItem;
}
  onPageChange(event: { pageIndex: number; pageSize: number }): void {
    const pageNumber = event.pageIndex + 1;  
    const pageSize = event.pageSize;
    this.GetGridDetailsPaging(this.siteId, pageNumber.toString(), pageSize.toString());
  }
  GetHouseDetails(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetHouseDetails(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                this.houseDataSource = itemsArray.map((item) => item.house);
                
            },
        });
}
GetCalloffDetails(calloffid: string) {
  this._EditSiteAppServiceProxy
      .GetCalloffDetails(calloffid)
      .pipe()
      .subscribe({
          next: (response) => {
              const itemsArray = response.body.result.items;
              console.log(itemsArray, "itemsArraycalloff");
              this.CalloffDataSource = itemsArray.map((item) => item.calloff);
              
          },
      });
}
GetPloteDetails(siteid: string) {
  this._EditSiteAppServiceProxy
      .GetPloteDetails(siteid)
      .pipe()
      .subscribe({
          next: (response) => {
              const itemsArray = response.body.result.items;
              this.plotDataSource = itemsArray.map((item) => ({
                  plot_ref: item.plot.plot_ref.trim(),
                  house_name: item.plot.house_name.trim(),
                  ...item.plot 
              }));

              this.combineColumns(); 
          },
          error: (err) => {
              console.error("Error loading plot details", err);
          }
      });
}

GetPlotServiceeDetails(siteid: string) {
  this._EditSiteAppServiceProxy
      .GetPlotServiceeDetails(siteid)
      .pipe()
      .subscribe({
          next: (response) => {
              const itemsArray = response.body.result.items;
              this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
              // console.log(this.plotServiceDataSource, "this.plotServiceDataSource");
          },
      });
}
    format(ratio) {
        return `Loading: ${ratio}%`;
    }

    customizeTooltip = ({ originalValue }: Record<string, string>) => ({ text: `${parseInt(originalValue)}%` });

    onGoButtonClick(): void {
       ;
        if (this.txtSearchBoxCompany.value !== '') {
            const searchBoxCompany = this.txtSearchBoxCompany.value;
           
        }
    }
}
