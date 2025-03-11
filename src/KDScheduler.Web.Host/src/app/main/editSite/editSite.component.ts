import {
  AfterViewInit,
  Component,
  Injector,
  Input,
  OnDestroy,
  OnInit,
  ViewChild,
  EventEmitter,
  Output,
  ChangeDetectorRef,
} from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { finalize, map, Subject, take, takeUntil, tap } from 'rxjs';
import { CellInfo, Customer, EditSiteAppServiceProxy, PriorityEntity, SelectedRange } from './editSite.service';
import { Paginator } from 'primeng/paginator';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { confirm as dxConfirm } from 'devextreme/ui/dialog';

import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import {
  DxDataGridComponent,
  DxTextBoxComponent,
  DxPopupModule,
  DxToolbarModule,
  DxDrawerComponent,
  DxTextAreaComponent,
} from 'devextreme-angular';
import { GridData, GridDataService2 } from './grid-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { EditSiteRoutingModule } from './editSite-routing.module'; // Correct name here
import { truncateSync } from 'fs';
import { DxoDataSourceComponent } from '@node_modules/devextreme-angular/ui/nested';
import CustomStore from 'devextreme/data/custom_store';
import {
  CellClickEvent,
  CellDblClickEvent,
  CellPreparedEvent,
  ContentReadyEvent,
  RowInsertedEvent,
  RowUpdatedEvent,
  RowRemovedEvent,
} from 'devextreme/ui/data_grid';
import { Appointment, appointmentUpdateModel } from '../schedule/models/calloff-model';
import { DateTime } from 'luxon';

import { LazyLoadEvent } from 'primeng/api';
import { ICON_REGISTRY_PROVIDER } from '@node_modules/@angular/material/icon';
import { DxContextMenuTypes } from 'devextreme-angular/ui/context-menu';
import { SelectedCellInfo } from './models/SelectedCellInfo';
import dxButton from '@node_modules/devextreme/ui/button';
import { SnagPramaters } from './models/snag-Pramaters';
import { ThemeSelectionPanelComponent } from '@app/shared/layout/theme-selection/theme-selection-panel.component';
import { calloffUpdateModel, plotUpdateModel, plotModel, RemindersUpdateModel } from './models/calloff-model';
import { schedulerCommandService } from '../schedule/services/scheduler-command.service';
import { MessagesTypes } from '../schedule/Enums/dev-extreeme-meesages';
import { Site_ContactDto, SiteDto } from '@shared/service-proxies/service-proxies';
import { Theme10BrandComponent } from '@app/shared/layout/themes/theme10/theme10-brand.component';
import { BlockScrollStrategy } from '@node_modules/@angular/cdk/overlay';
import { SiteContactDto } from './models/SiteContactDto';
import { VSiteNotesModel } from '../schedule/models/vsite-notes-model';
import { DomSanitizer, SafeHtml } from '@node_modules/@angular/platform-browser';
import { schedulerQueryService } from '../schedule/services/scheduler-query.service';

// Add this before the component class
interface DataSourceforGrid {
  data: any[];
  totalCount: number;
  extraInfo: string;
}

// Add new interface
interface GridDataSource {
  data: any[];
  totalCount: number;
  extraInfo: string;
}

// Add ServiceColor interface
interface ServiceColor {
  service_name: string;
  sub_Service_Name: string;
  colour_ID: number;
  colour_Name: string;
  plotid: number;
  hexColor: string;
  id: number;
}

@Component({
  templateUrl: './editSite.component.html',
  styleUrls: ['./editSite.component.css'],
  providers: [EditSiteAppServiceProxy],
  animations: [appModuleAnimation()],
})
export class EditSiteComponent extends AppComponentBase implements OnInit, OnDestroy, AfterViewInit {
  @ViewChild(DxDrawerComponent, { static: false }) drawer: DxDrawerComponent;
  // @ViewChild(DxTextAreaComponent) textArea!: DxTextAreaComponent;
  dataSourceAuditLog: any;
  isMainPopupVisible: boolean;
  leftClickedCell: { rowIndex: number; columnIndex: number; value: any; columnName: string };
  rightClickedCell: { rowIndex: any; columnIndex: any; value: any; columnName: any };
  gridDataSourceCustomerName: any;
  colorFilters: { [key: string]: string[] } = {};
  selectedPlots:  string[] = [];
  copiedRows: any[] = [];
  selectedColumns: string[] = [];
  ColordataSource: any[];
  selectedRows: any[] = [];
  selectedColors: { [key: string]: Set<string> } = {};
  customerId: any;
  customerName: any;
  newSiteId: any;
  IsEditSite: boolean = false;
  colorMapping: Record<string, string>;
  readonly allowedPageSizes = [5, 10,50,100, 'all'];
  public myObject: any = {}; 
  onRowRemoved(event: RowRemovedEvent) {
    const contactId = event.data.Site_Contact_id; // Get the ID of the contact
    // this.message.confirm(
    //   'Are you sure you want to delete this Plot?',
    //   '',
    //   (result: boolean) => {
    //     if (result) {}
    // console.log("Soft Deleting Contact ID:", contactId);

    this._EditSiteAppServiceProxy.DeleteSiteContact(contactId).subscribe({
      next: () => {
        console.log('Contact soft-deleted successfully.');
        // this.loadSiteContacts(); // Refresh grid to reflect changes
      },
      error: (error) => {
        console.error('Error soft deleting contact:', error);
      },
    });
  }
  onRowUpdated(event: RowUpdatedEvent) {
    const updatedContact = new Site_ContactDto({
      id: event.data.Site_Contact_id, // Keep existing ID
      siteID: Number(this.siteId),
      fullName: event.data.fullName || '',
      position: event.data.position || '',
      fax: event.data.fax || '',
      notes: event.data.notes || '',
      telephone: event.data.telephone || '',
      email: event.data.email || '',
      deleted: event.data.deleted ?? false, // Ensure 'deleted' is boolean
    });


  this._EditSiteAppServiceProxy.UpdateSiteContact(updatedContact).subscribe({
    next: (response) => {
      // console.log("Contact updated successfully:", response);
      this._schedulerCommandService.ShowMessage('Contact updated successfully', MessagesTypes.success);
      // this.loadSiteContacts(); // Refresh grid
      this.GetSiteContact(this.siteId);
    },
    error: (error) => {
      // console.error("Error updating contact:", error);
      this._schedulerCommandService.ShowMessage('Failed to updating contact. Please try again.', MessagesTypes.error);
    }
  });
}
onRowInserted(event: RowInsertedEvent) {
  const newContact = new Site_ContactDto({
    id: 0, // ID should be 0 for new contacts
    siteID: Number(this.siteId),
    fullName: event.data.fullName || '',
    position: event.data.position || '',
    fax: event.data.fax || '',
    notes: event.data.notes || '',
    telephone: event.data.telephone || '',
    email: event.data.email || '',
    deleted: false, // Always false when adding
  });

    // console.log('Sending to API:', newContact);

    this._EditSiteAppServiceProxy.AddSiteContact(newContact).subscribe({
      next: (response) => {
        this._schedulerCommandService.ShowMessage('Site added contact successfully', MessagesTypes.success);
        this.GetSiteContact(this.siteId);
      },
      error: (error) => {
        // console.error("Error adding contact:", error);
        this._schedulerCommandService.ShowMessage('Failed to add contact. Please try again.', MessagesTypes.error);
      },
    });
  }

 
  onToolbarPreparing(e: any): void {
    const dataGrid = e.component;
  
    e.toolbarOptions.items.unshift({
      location: 'before',
      template: 'colorFilterTemplate',
    });
  
    // Add color boxes dynamically to service columns
    setTimeout(() => {
      dataGrid.getVisibleColumns().forEach((column: any) => {
        if (!['plotid', 'plot_Number', 'house_Type'].includes(column.dataField)) {
          this.addColorFilterToHeader(column.dataField, dataGrid);
        }
      });
    });
  }
  
  onContentReady(e: any) {
    console.log("onContentReady triggered");
    setTimeout(() => {
      e.component.getVisibleColumns().forEach((column: any) => {
        // console.log("Processing column:", column.dataField);
        if (!['plotid', 'plot_Number', 'house_Type'].includes(column.dataField)) {
          this.addColorFilterToHeader(column.dataField, e.component);
        }
      });
    });
  }
  
  addColorFilterToHeader(columnName: string, dataGrid: any): any {
    const colors = this.colorFilters[columnName] || [];
    if (!colors.length) {
      return columnName;
    }
  
    return {
      template: (container: HTMLElement) => {
        // 1) Create a wrapper for the entire custom header
        const headerDiv = document.createElement('div');
        headerDiv.style.display = 'flex';
        headerDiv.style.flexDirection = 'column';
        headerDiv.style.alignItems = 'center';
        headerDiv.style.padding = '4px';
  
        // 2) Title container + text
        const titleContainer = document.createElement('div');
        titleContainer.style.display = 'flex';
        titleContainer.style.alignItems = 'center';
        titleContainer.style.justifyContent = 'center';
        titleContainer.style.marginBottom = '4px';
  
        const titleSpan = document.createElement('span');
        titleSpan.textContent = columnName;
        titleSpan.style.fontWeight = 'bold';
  
        titleContainer.appendChild(titleSpan);
        headerDiv.appendChild(titleContainer);
  
        // 3) Container for color boxes
        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.gap = '4px';
        buttonContainer.style.justifyContent = 'center';
        buttonContainer.style.flexWrap = 'wrap';
        buttonContainer.style.marginBottom = '4px';
  
        // Make sure we have a Set for selected colors
        if (!this.selectedColors[columnName]) {
          this.selectedColors[columnName] = new Set<string>();
        }
  
        // 4) Create a colored button for each color
        colors.forEach(color => {
          const colorButton = document.createElement('button');
          colorButton.type = 'button';
          colorButton.style.width = '24px';
          colorButton.style.height = '24px';
          colorButton.style.padding = '0';
          colorButton.style.border = '1px solid #ddd';
          colorButton.style.borderRadius = '4px';
          colorButton.style.backgroundColor = color;
          colorButton.style.cursor = 'pointer';
          colorButton.style.transition = 'all 0.2s ease-in-out';
          colorButton.title = `Filter by ${color}`;
  
          // If color is selected, style it differently
          const isSelected = this.selectedColors[columnName].has(color);
          if (isSelected) {
            colorButton.style.boxShadow = '0 0 0 2px #1890ff';
            colorButton.style.transform = 'scale(1.1)';
          }
  
          // Handle click: toggle color selection
          colorButton.onclick = (e: MouseEvent) => {
            e.stopPropagation();
            e.preventDefault();
  
            if (this.selectedColors[columnName].has(color)) {
              this.selectedColors[columnName].delete(color);
              colorButton.style.boxShadow = 'none';
              colorButton.style.transform = 'scale(1)';
            } else {
              this.selectedColors[columnName].add(color);
              colorButton.style.boxShadow = '0 0 0 2px #1890ff';
              colorButton.style.transform = 'scale(1.1)';
            }
  
            // Apply the filter with the updated set of colors
            this.applyColorFilter(columnName);
  
            // Refresh the grid
            if (dataGrid && dataGrid.instance) {
              dataGrid.instance.refresh();
            }
          };
  
          buttonContainer.appendChild(colorButton);
        });
  
        // 5) Append the color buttons container
        headerDiv.appendChild(buttonContainer);
  
        // 6) Create and append the clear filter button
        const clearButtonContainer = document.createElement('div');
        clearButtonContainer.style.display = 'flex';
        clearButtonContainer.style.justifyContent = 'center';
        clearButtonContainer.style.width = '100%';
        clearButtonContainer.style.marginTop = '4px';

        const clearButton = document.createElement('button');
        clearButton.innerHTML = '❌';
        clearButton.type = 'button';
        clearButton.style.border = '1px solid #ddd';
        clearButton.style.background = 'transparent';
        clearButton.style.cursor = 'pointer';
        clearButton.style.padding = '4px 8px';
        clearButton.style.fontSize = '12px';
        clearButton.style.display = 'flex';
        clearButton.style.alignItems = 'center';
        clearButton.style.justifyContent = 'center';
        clearButton.style.borderRadius = '4px';
        clearButton.style.transition = 'all 0.2s ease-in-out';
        clearButton.title = 'Clear filters';
  
        // Add hover effect
        clearButton.onmouseenter = () => {
          clearButton.style.background = 'rgba(255, 0, 0, 0.1)';
          clearButton.style.transform = 'scale(1.1)';
        };
        clearButton.onmouseleave = () => {
          clearButton.style.background = 'transparent';
          clearButton.style.transform = 'scale(1)';
        };
  
        // Handle clear button click
        clearButton.onclick = (e: MouseEvent) => {
          e.stopPropagation();
          e.preventDefault();
  
          // Reset selectedColors for this column
          if (this.selectedColors[columnName]) {
            this.selectedColors[columnName].clear();
          }
  
          // Apply empty filter
          this.applyColorFilter(columnName);
  
          // Refresh the grid
          if (dataGrid && dataGrid.instance) {
            dataGrid.instance.refresh();
          }
  
          // Reset visual state of color buttons
          const colorButtons = buttonContainer.getElementsByTagName('button');
          for (const btn of Array.from(colorButtons)) {
            (btn as HTMLButtonElement).style.boxShadow = 'none';
            (btn as HTMLButtonElement).style.transform = 'scale(1)';
          }
  
          clearButton.style.background = 'transparent';
          clearButton.style.transform = 'scale(1)';
        };
  
        clearButtonContainer.appendChild(clearButton);
        headerDiv.appendChild(clearButtonContainer);
  
        // 7) Finally, attach everything to the grid's header cell container
        container.appendChild(headerDiv);
      },
    };
  }
  
  toggleColorFilter(color: string, column: string) {
    if (!this.selectedColors[column]) {
      this.selectedColors[column] = new Set();
    }

    if (this.selectedColors[column].has(color)) {
      this.selectedColors[column].delete(color);
    } else {
      this.selectedColors[column].clear(); // Clear other colors first to only filter by one color
      this.selectedColors[column].add(color);
    }

    if (this.MainGrid) {
      const dataGrid = this.MainGrid.instance;
      
      if (this.selectedColors[column].size === 0) {
        // If no colors selected, clear the filter
        dataGrid.clearFilter();
      } else {
        // Apply filter for the selected color
        dataGrid.filter([column, 'contains', color]);
      }
      
      dataGrid.refresh();
    }
  }

  applyColorFilter(column: string) {
    if (this.MainGrid) {
      const dataGrid = this.MainGrid.instance;
      
      // Clear the selected colors for this column
      if (this.selectedColors[column]) {
        this.selectedColors[column].clear();
      }
      
      // Clear the filter for this column
      dataGrid.clearFilter();
      dataGrid.refresh();
    }
  }
  

   
  
  copySelectedRows() {
    if (this.copiedRows.length === 0) {
      this._schedulerCommand.ShowMessage('No rows selected to copy.', MessagesTypes.warning);
      return;
    }
  
    // Store in an array and log for debugging
    // console.log('Copied Rows:', this.copiedRows);
    this._schedulerCommand.ShowMessage(`${this.copiedRows.length} rows copied.`, MessagesTypes.success);
  }
  getCopiedRows() {
    return this.copiedRows;
  }
  onSelectionChanged(e: any): void {
    // this.selectedRows = e.selectedRowsData;
    // this.updateContextMenu(e);
  }

  
  closeCalloffpopup() {
    this.isDoubleClickPopupVisible = false;
  }

  closeDoubleClickPopup(): void {
    this.isDoubleClickPopupVisible = false;
  }

private isSelectingZeros = false;
public plotData: plotModel;
public callOffData: calloffUpdateModel;
public reminderData: RemindersUpdateModel;
  plotServiceDataSource: any[] = []; 
  plotDataSource: any[] = []; 
  staticColumns: any[] = []; 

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
    isShowAddServiceMultiplePlotPopupVisible: boolean = false;
    isVariationRulesPopupVisible: boolean = false;
    isAuditLogPopupVisible: boolean = false;
    isAdminSiteNotesPopupVisible: boolean = false;
    isDoubleClickPopupVisible: boolean = false;
    isFirstOpen: boolean = false;
    isContextMenuVisible: boolean = false;
    IsAdminSiteNote:boolean =false;
    isAuditLogDrawerOpen: boolean = false; 
    contextMenuTarget: any = null;
    IsEdit: boolean = false;
    isEditCalloff:boolean=false;
    isShowCreateReminderpopupVisible : boolean = false;
    isShowCreateCreatCallOffpopupVisible: boolean = false;
    isShowCalloffNotespopupVisible: boolean = false;
    isShowAuditLogCalloffpopupVisible: boolean = false;
    isShowEditCalloffpopupVisible: boolean = false;
    // isShowCalloffColorsSitepopupVisible :boolean= false;
    isShowColorsServicepopupVisible:boolean= false;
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
    contextMenuVisible: boolean = false;
    MainGridDataSource: any;
    CalloffEditDataSource: any;
    siteDataSource: any;
    data: SelectedCellInfo[] = [];
    buttonText:string;
    selectedRange:SelectedRange = {};
    shiftSelectRange: SelectedRange = {};
    isSelectionStopped!: boolean;
    cellInfos: CellInfo[] = [];
    selectedZeroCells: any[] = [];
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
    houseDataSource: any;
    AllFilter: boolean = true;
    ActiveCustomersFilter: boolean = false;
    InactiveCustomersFilter: boolean = false;
    isPopForEditSnag: boolean = false;
    CompleteSiteFilter: boolean = false;
    isLoading: boolean = true;
    siteData: SiteDto;
    tooltipVisible: boolean = false;
    callRef: number =0;
tooltipTarget: string = '';
selectedRowData: any = {};
selectedCellValue: any = {};
loadOptions: any = {
  skip: 0,      
  take: 10,     
};
    siteId: string = '';
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
    ];
    showDeleted = false;
    isDataLoaded = false;
    flagAsImportant = false;
    reloadAppointments = false;
    newNoteText: string = '';
    isTextEditorPopupVisible = false;
    notes: VSiteNotesModel[] = [];
    columnColorIds: { [key: string]: Set<string> } = {}; 
    filteredNotes: VSiteNotesModel[] = [];
    currentEditedNote: VSiteNotesModel | null = null;
    contextMenuForPlot = [{text: 'Add New Plot', icon: 'addtableheader',onItemClick: () => this.ShowAddNewPlot(event)},
      { text: 'Edit Plot',icon: 'edittableheader',onItemClick: () => this.ShowEditPlot(event) },
      { text: 'Add Plot Service',icon: 'increaseindent',onItemClick: () => this.ShowAddServiceMultiplePlot(event) },
      { text: 'Delete Plot' ,icon: 'trash',onItemClick: () => this.ShowDeletePlot(event,this.loadOptions) },
      { text: 'Add Snag',icon: 'add',onItemClick: () => this.ShowAddSnagCalloff(event) },
      { text: 'Edit Colours' ,icon: 'palette',onItemClick: () => this.showColorService(event) },
      { text: 'Audit Log' ,icon: 'info',onItemClick: () => this.ShowAuditLogCalloff(event) },
      ];
    // Define context menu items for other columns
    contextMenuForOtherColumns = [
      { text: 'Edit Call off', icon: 'info', onItemClick: () => this.EditCalloff(event) },
      { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(event) },
      { text: 'Delete Reminder', icon: 'bell', onItemClick: () => this.DeleteReminder(event) },
      { text: 'Delete Call off', icon: 'add', onItemClick: () => this.DeleteCalloff(event) },
      { text: 'Add/Edit Note', icon: 'add', onItemClick: () => this.ShowAddEditNote(event) },
    ];
    zeroStartMenuItems = [
      { text: 'Create Call off', icon: 'add', onItemClick: () => this.AddCalloff(event) },
      { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(event) }
    ];
    SelectedtMenuItems = [
      { text: 'Add to Current Call off', icon: 'add', onItemClick: () => this.AddCalloff(event) },
    ];

  isPopupVisible = false;
  popupData: {
    Callref: number;
    plot_description: string;
    service_description: string;
    datescheduled: string;
    Assinto: string;
    status: string;
  } | null = null;

  tabs: { label: string; content: string }[];
  activeTab: { label: string; content: string };
  loadingVisible: boolean;
  totalRecords: any;
  pageSize: number = 10;
  CalloffDataSource: any;
  disabled = true;
    

    existingPlotReferences: Set<string> = new Set(); 
  
  // tooltipTarget: HTMLElement;
  tooltipContent: any;
  plotId: any;
    constructor(
        injector: Injector,
        private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
        private _gridDataService: GridDataService2 ,
        private _schedulerQueryService: schedulerQueryService,
        private _schedulerCommandService:schedulerCommandService,
        private _schedulerCommand: schedulerCommandService,
        private route: ActivatedRoute,private router: Router,
        private cdr: ChangeDetectorRef,
            private sanitizer: DomSanitizer,
        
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
          icon: 'email',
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
      this.callOffData.siteId=this.siteId 
    }
    showAddCalloff()
    {
      this.isShowEditCalloffpopupVisible = true;
      this.isEditCalloff=false;
    }
    showCalloffColors(event){
    
      this.isShowColorsServicepopupVisible= true;
    }
    showColorService(event){
      this.plotData.plotid=this.selectedRowData.plotid;
      this.plotData.siteId= this.siteId;
      this.isShowColorsServicepopupVisible = true;
    }
    // closeCalloffColors()
    // {
    //   this.isShowCalloffColorsSitepopupVisible = false;
    // }
    
    closeEditCalloff(){
      this.isShowEditCalloffpopupVisible = false;
    }
    closeColorService(){
      this.isShowColorsServicepopupVisible= false;
    }
    ShowAddSnagCalloff(event) {
      this.showAddSnagPopup();
    }
    closeAddNewPlot() {
      this.isShowAddNewPlotPopupVisible = false;
    }
    closeAddServiceMultiplePlot() {
      this.isShowAddServiceMultiplePlotPopupVisible = false;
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
    addButtonOptions = this.createButtonOptions(
      'Add',
      'success',
      'plus',
      () => ((this.isTextEditorPopupVisible = true), this.clearTextBox()),
    );
    closeButtonOptions = this.createButtonOptions('Close', 'danger', 'close', () => this.closePopup2(), 'outlined');
    saveButtonOptions = this.createButtonOptions('Save', 'success', 'save', () => this.saveNewNote());
    cancelButtonOptions = this.createButtonOptions('Cancel', 'danger', 'close', () => this.closeTextEditor(), 'outlined');
    saveNote() {
      this.isTextEditorPopupVisible = true;
      this.clearTextBox();
    }
    showAdminSiteNotesPopup() {
      this.isAdminSiteNotesPopupVisible = true;
      this.IsAdminSiteNote=true;
    }
    onCloseAdminSiteNotesPopup() {
      this.isAdminSiteNotesPopupVisible = false;
    }
    ngOnInit(): void {
      this.IsAdminSiteNote==true;
      this.route.queryParams.subscribe((params) => {
       this.isFirstOpen=true;
        this.IsEditSite = params['IsEditSite'] === "true";
        this.siteId = params['siteId'];
      // -----testing colors

      // const jsonData = {
      //   totalCount: 30,
      //   data: [
      //     {
      //       plotid: 48498,
      //       plot_Number: '1         ',
      //       house_Type: 'A                             ',
      //       ExternalFrames: '0;353427;9.99:22,16,28,34',
      //       InternalFrames: '0;353428;4.32:22,16,28,34',
      //       Sanitary: '0;353429;11.55:22,16,28,34',
      //       PartLSkirtings: '0;353430;5.55:22,16,28,34',
      //       TiledVinylFloors: '10;338019;44268;24/02;2;0:22,16,28,34',
      //     },
      //     {
      //       plotid: 48499,
      //       plot_Number: '2         ',
      //       house_Type: 'A                             ',
      //       ExternalFrames: '0;353431;9.99:16,34,28,22',
      //       InternalFrames: '10;338021;40823;11/11;3;0:16,34,28,22',
      //       Sanitary: '0;353432;11.55:16,34,28,22',
      //       PartLSkirtings: '0;353433;5.55:16,34,28,22',
      //       TiledVinylFloors: '10;338024;44268;24/02;2;0:16,34,28,22',
      //     },
      //   ],
      // };
  
      // this.processColorData(jsonData.data);
    
    
   
      // --------
    
        if (this.IsEditSite == true ) {
          if (this.siteId) {
            this.MainGridDataSource = new DataSource({
              store: new CustomStore({
                key: 'plot_Number',
                load: (loadOptions: any) => {
                  return this.fetchData(loadOptions).then(result => {
                    // Store extraInfo in a separate property
                    if (result.extraInfo) {
                      this.colorMapping = this.parseExtraInfo(result.extraInfo);
                    }
                    return {
                      data: result.data,
                      totalCount: result.totalCount
                    };
                  });
                }
              }),
              paginate: true,
              pageSize: 10
            });

            this.GetSiteDetails(this.siteId);
            const defaultPageNumber = '1';
            const defaultPageSize = '10';
            this.GetHouseDetails(this.siteId);
            this.GetSiteContact(this.siteId);          

          this.loadNotes(this.siteId);
          var t = this.IsAdminSiteNote;
        } else {
          console.error('No siteId found in query parameters.');
        }
      } else if (this.IsEditSite == false) {
        this.customerName = params['customerName'];
        this.customerId = params['customerId'];

        console.log('Customer ID:', this.customerId);
        console.log('Site ID:', this.siteId);
      } else {
        console.warn('Missing or invalid siteId');
      }
    });
    this.siteData = new SiteDto();
    this.siteData.id = 0;
    // this.siteData.customerid = Number(this.customerId);
    this.siteData.customerid = 0;

      this.siteData.company = '';
      this.siteData.site_name = '';
      this.siteData.site_address_1 = '';
      this.siteData.site_address_2 = '';
      this.siteData.site_address_3 = '';
      this.siteData.site_address_4 = '';
      this.siteData.site_address_5 = '';
      this.siteData.site_status = 0;
      this.siteData.purchase_order = '';
      this.siteData.payment_terms = '';
      this.siteData.notes_site = '';
      this.siteData.notes_internal = '';
      this.siteData.calloff_notice = 0;
      this.siteData.deleted = false;
      this.siteData.date_start =DateTime.fromJSDate(new Date()),
      this.siteData.date_complete = DateTime.fromJSDate(new Date()),
      this.siteData.status = 0;
      this.siteData.complete = 0;
      this.siteData.createdby = '';
      this.siteData.createddate = DateTime.fromJSDate(new Date()),
      this.siteData.disable_no = false;
      this.siteData.validation1 = 0;
      this.siteData.validation2 = 0;
      this.siteData.validation3 = 0;
      this.siteData.validation4 = 0;
      this.siteData.notes_preplaster ='';
      this.siteData.notes_ext_frames = '';
      this.siteData.notes_int_frames = '';
      this.siteData.notes_Sanitary = '';
      this.siteData.notes_part_skiting = '';
      this.siteData.qslimit = 0;
      this.siteData.complete_Overide = false;
      // this.route.queryParams.subscribe(params => {
      //   this.IsEditSite = params['IsEditSite'];
      
        
        
       
     
      // });
      

    

      // this.route.queryParams.subscribe((params) => {
      //  
      //   this.IsEditSite= params['IsEditSite']
      //   if(this.IsEditSite == true) {
      //    
      //   const siteId = params['siteId'];
      //   this.siteId = siteId; 
       
      // }
      // });
 
        // this.loadPlotServiceData();
        
        // this.combineColumns();
        this._gridDataService.getGridData().subscribe((data) => {
            this.Cdata = data;
        });
    }
    // fetchData(loadOptions: any): Promise<any> {
    //   const pageIndex = Math.floor((loadOptions.skip || 0) / this.pageSize) + 1;
    //   const pageSize = loadOptions.take || this.pageSize; // Use default if not provided
    
    //   return this._EditSiteAppServiceProxy
    //     .GetGridDetailsPaging(this.siteId, pageIndex.toString(), pageSize.toString())
    //     .pipe(tap(response => console.log('Response test:', response)),
    //       map((response) => ({
    //         data: response.data || [],  // Ensure data is an array
    //         totalCount: response.totalCount || 0, // Ensure total count is valid
    //       })),
          
    //     )
    //     .toPromise()
    //     .catch((error) => {
    //       console.error('Error fetching data:', error);
    //       return { data: [], totalCount: 0 }; // Return empty array in case of failure
    //     });
    // }
    fetchData(loadOptions: any): Promise<any> {
      const pageIndex = Math.floor((loadOptions.skip || 0) / this.pageSize) + 1;
      const pageSize = loadOptions.take || this.pageSize;
    
      return this._EditSiteAppServiceProxy
        .GetGridDetailsPaging(this.siteId, pageIndex.toString(), pageSize.toString())
        .pipe(
          tap(response => {
            console.log('Response test:', response);
            // Extract service columns and colors from the data
            this.serviceColumns = this.extractServiceColumns(response.data);
            this.colorMapping = this.parseExtraInfo(response.data);
          }),
          map((response) => ({
            data: response.data || [],
            totalCount: response.totalCount || 0,
            extraInfo: response.extraInfo
          }))
        )
        .toPromise()
        .then((result) => {
          setTimeout(() => {
            if (this.MainGrid) {
              this.MainGrid.instance.columnOption("plotid", "visible", false);
            }
          }, 0);
          return result;
        });
    }
    
      emailButtonOptions: Record<string, unknown>;

  // closeButtonOptions: Record<string, unknown>;
   fillEmptyCell(columnName: string, rowData: any): string {
    if (columnName === 'house_Type' && !rowData[columnName]) {
      return 'Unknown House'; 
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
  processColorData(data: any[]) {
    // The colors are now handled by parseExtraInfo
    this.ColordataSource = data;
  }
  parseExtraInfo(extraInfo: any): Record<string, string> {
    debugger;
    const colorMapping: Record<string, string> = {};
    this.colorFilters = {}; // Reset color filters

    // Handle string format (pipe-separated service entries)
    if (typeof extraInfo === 'string') {
        try {
            // Split by pipe to get service entries
            const serviceEntries = extraInfo.split('|');
            
            serviceEntries.forEach(entry => {
                if (!entry) return;
                
                const [serviceName, colors] = entry.split(':');
                if (serviceName && colors) {
                    // Store colors as comma-separated string
                    colorMapping[serviceName] = colors;
                    // Update colorFilters with the array of colors, excluding white
                    this.colorFilters[serviceName] = colors.split(',')
                        .map(c => c.trim())
                        // .filter(c => c.toUpperCase() !== '#FFFFFF');
                }
            });
        } catch (error) {
            console.error('Error parsing string extraInfo:', error);
        }
    }
    // Handle array format (array of row data)
    else if (Array.isArray(extraInfo)) {
        extraInfo.forEach(row => {
            // Iterate through each property in the row
            Object.entries(row).forEach(([key, value]) => {
                // Skip non-service columns
                if (['plotid', 'plot_Number', 'house_Type'].includes(key)) {
                    return;
                }

                // Extract color from the value string
                if (typeof value === 'string' && value.includes('#')) {
                    const color = value.split('#')[1];
                    if (!color || color.toUpperCase() === 'FFFFFF') return;

                    // Initialize arrays if they don't exist
                    if (!this.colorFilters[key]) {
                        this.colorFilters[key] = [];
                    }
                    if (!colorMapping[key]) {
                        colorMapping[key] = '';
                    }

                    // Add color if it's not already in the array
                    if (!this.colorFilters[key].includes('#' + color)) {
                        this.colorFilters[key].push('#' + color);
                        colorMapping[key] = colorMapping[key] ? colorMapping[key] + ',' + '#' + color : '#' + color;
                    }
                }
            });
        });
    } else {
        console.warn('extraInfo is neither a string nor an array:', extraInfo);
    }

    return colorMapping;
  }
  

  
  
  


  selectAll() {
    // this.MainGrid.instance.selectAll();
    // this.pageSize=1;
  }

  deselectAll() {
    // this.MainGrid.instance.deselectAll();
  }
  ShowVisit() {
    this.isSyteVisitsPopupVisible = true;
  }
  ShowMeating() {
    this.isMeatingPopupVisible = true;
  }
  closeMeating() {
    this.isMeatingPopupVisible = false;
  }
  sanitizeHtml(html: string): SafeHtml {
      return this.sanitizer.bypassSecurityTrustHtml(html);
    }
    private createButtonOptions(
      text: string,
      type: string,
      icon: string,
      onClick: () => void,
      stylingMode = 'contained',
    ) {
      return {
        text,
        type,
        stylingMode: stylingMode,
        icon,
        onClick,
      };
    }
    toggleDeleted(): void {
      this.showDeleted = !this.showDeleted;
    }
  
    private loadNotes(sietId: string) {
      this.IsAdminSiteNote = true;
      this.isDataLoaded = false;
    
      if (this.IsAdminSiteNote) {
        this._schedulerQueryService
          .getSiteNotes(sietId)
          .pipe(
            take(1),
            finalize(() => (this.isDataLoaded = true))
          )
          .subscribe({
            next: (notes) => {
              if (notes && notes.length > 0) { // Check if notes exist
                if( this.isFirstOpen=true)
                {
                // this.isAuditLogDrawerOpen = true;
                this.isFirstOpen=false;
              }
              }
              this.notes = notes;
              this.filterNotes();
            },
            error: (error) => {
              console.error('Failed to load notes', error);
              this._schedulerCommandService.ShowMessage('Failed to load notes', MessagesTypes.error);
            },
          });
      }
    }
    
   private filterNotes() {
       this.filteredNotes = this.showDeleted ? this.notes : this.notes.filter((note) => !note.deleted);
       this.cdr.detectChanges();
     }
   
     formatDate(date: string | null): string {
       return date ? DateTime.fromISO(date).toFormat('dd/MM/yyyy') : 'No Date Provided';
     }
   
     onOptionChanged(event: any) {
       if (event.value !== undefined) {
         this.filterNotes();
       }
     }
   
     toggleImportance(note: any): void {
       note.important = !note.important;
       this.updateNote(note, true);
     }
     handleSiteUpdated(): void {
      this.loadCustemerVisible = false;
      this.GetSiteDetails(this.siteId);
    }
     saveNewNote() {
       if (!this.newNoteText.trim()) {
         this._schedulerCommandService.ShowMessage('Note text cannot be empty!', MessagesTypes.error);
         return;
       }
   
       if (this.currentEditedNote) {
         this.currentEditedNote.notes = this.newNoteText;
         this.currentEditedNote.important = this.flagAsImportant;
         this.updateNote(this.currentEditedNote);
       } else this.addNewNote();
     }
      private addNewNote() {
      this._schedulerCommandService
        .addNewNoteToSite(Number(this.siteId), this.newNoteText, this.flagAsImportant)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommandService.ShowMessage('New note added successfully!', MessagesTypes.success);
            this.reloadAppointments = true;
            this.loadNotes(this.siteId);
            this.isTextEditorPopupVisible = false;
          },
          error: (error) => {
            console.error('Failed to save note', error);
            this._schedulerCommandService.ShowMessage('Failed to save note', MessagesTypes.error);
          },
          complete: () => {
            this.clearTextBox();
            this.closeTextEditor();
          },
        });
    }
  
    private updateNote(note: VSiteNotesModel, isImportanceUpdate = false) {
      this._schedulerCommandService
        .updateSiteNote(note.id, note.notes, note.important)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommandService.ShowMessage('Note importance updated successfully!', MessagesTypes.success);
            this.loadNotes(this.siteId);
            this.isTextEditorPopupVisible = false;
            this.cdr.detectChanges();
          },
          error: (error) => {
            if (isImportanceUpdate) note.important = !note.important;
            console.error('Failed to update note importance', error);
            this._schedulerCommandService.ShowMessage('Failed to update note importance', MessagesTypes.error);
            this.cdr.detectChanges();
          },
        });
    }
  
    deleteNote(note: VSiteNotesModel) {
      dxConfirm('Are you sure you want to delete this note?', 'Delete Note').then((dialogResult) => {
          if (dialogResult) {
              this._schedulerCommandService
                  .deleteSiteNote(note.id, this.siteId)
                  .pipe(take(1))
                  .subscribe({
                      next: () => {
                          this._schedulerCommandService.ShowMessage('Note deleted successfully!', MessagesTypes.success);
                          this.reloadAppointments = true;
                          this.loadNotes(this.siteId);
                      },
                      error: (error) => {
                          console.error('Failed to delete note', error);
                          this._schedulerCommandService.ShowMessage('Failed to delete note', MessagesTypes.error);
                      },
                  });
          }
      });
  }

  editNote(note: VSiteNotesModel) {
    this.currentEditedNote = note;
    this.newNoteText = note.notes;
    this.flagAsImportant = note.important || false;
    this.isTextEditorPopupVisible = true;
  }

  onNoteTextChange(newText: string) {
    this.newNoteText = newText;
  }

  clearTextBox() {
    this.newNoteText = '';
    this.flagAsImportant = false;
  }

  closeTextEditor() {
    this.isTextEditorPopupVisible = false;
    this.clearTextBox();
    this.currentEditedNote = null;
  }
  adjustTextareaHeight(textArea: any) {
    setTimeout(() => {
      if (textArea && textArea._$element) {
        textArea.option('height', 'auto'); // إعادة ضبط الارتفاع إلى تلقائي
        textArea.option('height', textArea._$element[0].scrollHeight + 'px'); // ضبط الارتفاع بناءً على المحتوى
      }
    }, 0);
  }
  
  closePopup2() {
    this.isMainPopupVisible = false;
    this.onClose.emit(this.reloadAppointments);
  }
  onRefreshEvent() {
    // this.onCurrentDateChange(this.currentDate);
    // this.getTasks();
    // this.getApplicators();
  }
  MainGridUpdated(): void {
    this.MainGrid.instance.refresh();
  }

    
    showEditSnagPopup(): void {
      this.isEditSnagPopupVisible = true;
      this.Snags = { siteId:this.siteId , showSnags: false, editSnags: true, deleteSnags: false };
  }
  showDeleteSnagPopup(): void {
    this.isDeleteSnagPopupVisible = true;
    this.Snags = { siteId: this.siteId, showSnags: false, editSnags: false, deleteSnags: true };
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
  }
  onCloseAddSnagPopup() {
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
        this.isDeleteSnagPopupVisible = false;
      }
    onCloseEditSnagePopup(event: boolean) {
      this.isEditSnagPopupVisible = false;
    }
    onCloseDeleteSnagePopup(event: boolean) {
    }
    
    onRowPrepared(e: any): void {
      if (e.rowType !== 'data') return; // Only process data rows
  
      const visibleColumns = e.component.getVisibleColumns();
  
      visibleColumns.forEach((column, colIndex) => {
          const columnField = column.dataField; // Column field name
          const cellValue = e.data[columnField]; // Get cell value
          const cellElement = e.rowElement.cells[colIndex];
  
          if (cellElement && typeof cellValue === "string") {
              let parts = cellValue.split(":"); // Extract parts before and after `:`
              let price = parts[0].trim(); // First part (before `:`) is the price
              let colorCodes = parts.length > 1 ? parts[1].split(",").map(c => c.trim()) : [];

              // Avoid adding £ for "Plot Number" and "House Type" columns
              if (columnField !== "plot_Number" && columnField !== "house_Type") {
                  if (price.startsWith("0;")) {
                      let priceParts = price.split(";");
                      price = `${priceParts[2] || "0.00"}`; // Extract price
                  }
  
                  price = `£${price}`; // Format with £ symbol
              }
  
              cellElement.innerHTML = price; // Set formatted price or text
  
              // Apply background color logic for statuses
              if (cellValue.includes(";")) {
                  const [status, id, callRef, date, notecount, reminderFlag] = cellValue.split(";");
  
                  const statusStyles: Record<string, string> = {
                      '0': '#FECACA', '2': '#c8c8ff', '4': '#FFFFC8',
                      '6': '#C8FFC8', '8': '#64C864', '9': '#FFC8FF',
                      '10': '#c8c8ff', '11': '#85B7F2', '7': '#c8c8ff',
                      '5': '#FDC48A'
                  };
  
                  cellElement.style.backgroundColor = statusStyles[status] || '';
  
                  if (status !== '0') {
                      cellElement.innerHTML = callRef;
  
                      const datePriorityContainer = document.createElement('span');
                      datePriorityContainer.style.cssText = `display: inline-flex; align-items: center; margin-left: 8px;`;
  
                      // Add the date
                      const dateSpan = document.createElement('span');
                      dateSpan.textContent = date;
                      dateSpan.style.cssText = `color: #808080; font-weight: bold; margin-right: 4px;`;
                      datePriorityContainer.appendChild(dateSpan);
  
                      // Add priority count bubble if notecount exists
                      if (notecount && notecount !== '0') {
                          const prioritySpan = document.createElement('span');
                          prioritySpan.textContent = notecount;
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
                              margin-left: 4px;
                          `;
                          datePriorityContainer.appendChild(prioritySpan);
                      }
  
                      // Add bell icon if reminder exists
                      if (reminderFlag === '1') {
                          const bellIcon = document.createElement('span');
                          bellIcon.innerHTML = '🔔';
                          bellIcon.style.cssText = `margin-left: 6px; color: #FFA500; font-size: 14px;`;
                          datePriorityContainer.appendChild(bellIcon);
                      }
  
                      cellElement.appendChild(datePriorityContainer);
                  }
              }
  
              // Move color boxes to the end of processing
              if (colorCodes.length > 0) {
                  const colorBoxContainer = document.createElement("div");
                  colorBoxContainer.style.display = "inline-flex";
                  colorBoxContainer.style.marginLeft = "5px";
  
                  colorCodes.forEach(color => {
                      const colorBox = document.createElement("div");
                      colorBox.style.width = "12px";
                      colorBox.style.height = "12px";
                      colorBox.style.borderRadius = "3px";
                      colorBox.style.backgroundColor = color;
                      colorBox.style.marginRight = "3px";
                      colorBox.style.border = "1px solid #000";
                      colorBoxContainer.appendChild(colorBox);
                  });
  
                  // Append color boxes at the end
                  cellElement.appendChild(colorBoxContainer);
              }
          }
      });
  }
  
  
  
    
    

    onContextMenuItemClick(event: any): void {
   
      const action = event.itemData.text;
      console.log(event, "action");
      if (action === 'Add New Plot') {
        this.ShowAddNewPlot(event)
        this.IsEdit = false;
      }
      else if (action === 'Edit Plot') {
       var s = this.selectedRowData
        this.ShowAddNewPlot(event)
        this.IsEdit = true;
      }

      if (action === 'Add Plot Service') {
        this.ShowAddServiceMultiplePlot(event)
        this.IsEdit = false;
      }
      else if (action === 'Delete Plot') {
        // this.ShowDeletePlot(event)
        this.ShowDeletePlot(event, this.loadOptions);

      }
      else if (action === 'Add Snag') {
        this.ShowAddSnagCalloff(event)
      }
      else if (action === 'Edit Colours') {
        this.showColorService(event)
      }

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
      else if(action === 'Add/Edit Note' ){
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
    closeAddCallOff(){
      this.isShowCreateCreatCallOffpopupVisible = false;
    }
    closeCalloffNotes(){
      this.isShowCalloffNotespopupVisible = false;
    }
    
    contextMenuPosition: any = {
      at: 'left top',
      my: 'left top',
      of: null,
    };
    

  
  
    // ================
    // Context Menu Handlers
    // ================
    AddCalloff(selectedRow: any): void {
      const selectedcells =this.selectedZeroCells;
      // const rightClickedCell = this.selectedCellValue;
      this.callOffData.siteId = this.siteId;
      this.callOffData.sitetext = this.gridDataSource[0]?.site_name?.trim();
      this.callOffData.service_description=  this.selectedColumns.join(', ');
      this.callOffData.plot_description=  this.selectedPlots.join(', ');
      this.callOffData.targetCellsData = selectedcells;
      this.isShowCreateCreatCallOffpopupVisible= true;
    }
    EditCalloff(selectedRow: any): void {
debugger
  this.callOffData.callRef = Number(this.extractThierdValue(this.selectedCellValue));
 
  if (this.callOffData.callRef !== 0) {
    this.GetCalloffDetails(this.callOffData.callRef.toString());
    this.isShowEditCalloffpopupVisible= true;
  } else {
    // console.warn("⚠️ callRef يساوي 0، لم يتم استدعاء GetCalloffDetails");
  }
    
    
 
    }
    DeleteCalloff(selectedRow: any): void {
      this.callRef=Number( this.extractThierdValue(this.selectedCellValue));
      this.deleteCalloff(this.callRef);
      this.isDoubleClickPopupVisible=false;
      this.MainGrid.instance.refresh();
    }
    AddReminder(selectedRow: any): void {
   
      this.callRef=Number( this.extractThierdValue(this.selectedCellValue));
      this.reminderData.callRef = this.callRef;
      this.reminderData.siteid = this.siteId;
      this.reminderData.sitetext=this.gridDataSource[0]?.site_name?.trim();
      // const value = e.component.cellValue(rowIndex, columnIndex);

      this.isShowCreateReminderpopupVisible= true;
      //  console.log('Adding reminder for row:', selectedRow);
    }
    DeleteReminder(selectedRow: any): void {
     var y = this.selectedCellValue
      this.callRef=Number( this.extractThierdValue(this.selectedCellValue));
      this.deleteReminder(this.callRef);
      this.MainGrid.instance.refresh();
    }
    ShowAddEditNote(selectedRow: any): void {
      this.callRef=Number( this.extractThierdValue(this.selectedCellValue));
      this.callOffData.callRef = this.callRef;
      this.isShowCalloffNotespopupVisible= true;     
    }
    onRowSelectionChanged(e: any) {
      if (e.selectedRowsData.length > 0) {
        this.selectedRowData = e.selectedRowsData[0]; 
        this.copiedRows = e.selectedRowsData;
        console.log('Selected Row:', this.selectedRowData);
      } else {
        this.selectedRowData = null; 
      }
    }
    ShowAddNewPlot(selectedRow: any): void {
      this.plotData.plotid=selectedRow.plotid;
      this.plotData.IsEdit =false;
      this.plotData.siteId= this.siteId;
      this.isShowAddNewPlotPopupVisible=true;
    }
    ShowAddServiceMultiplePlot(selectedRow: any): void {
      this.plotData.plotid=selectedRow.plotid;
      this.plotData.IsEdit =false;
      this.plotData.siteId= this.siteId;
      this.copiedRows = this.copiedRows.map(({ plotid, plot_Number, house_Type }) => ({
        plotid,
        plot_Number: plot_Number.trim(), // Trim extra spaces if needed
        house_Type: house_Type.trim()
      }));
      this.isShowAddServiceMultiplePlotPopupVisible=true;
    }
    ShowEditPlot(selectedRowData: any): void {
     var o = this.selectedRowData
      // if (selectedRow && selectedRow.plotid) {
        this.plotData.plotref = String(this.selectedRowData.plot_ref).replace(/\s/g, "");
        this.plotData.plotid=this.selectedRowData.plotid;
        this.plotData.plotref=this.selectedRowData.plot_Number.replace(/^\s+|\s+$/g, '');
        this.plotData.houseType=this.selectedRowData.house_Type.replace(/^\s+|\s+$/g, '');
        this.plotData.IsEdit =true;
        this.plotData.siteId= this.siteId;
      this.isShowAddNewPlotPopupVisible=true;
      // }
    }
  
    ShowDeletePlot(selectedRow: any, loadOptions: any): void {
      this.message.confirm(
        'Are you sure you want to delete this Plot?',
        '',
        (result: boolean) => {
          if (result) {
           this.selectedRowData
            this.plotData.plotid = this.selectedRowData.plotid;
            this.MainGrid.instance.refresh();
            this.DeletePlot(this.plotData.plotid, loadOptions);
          }
        }
      );
    }
  


  
    onCellContextMenu(e: any): void {
     
      if (e.rowType !== 'data') {
        return;
      }
    
      const allowedColumns = ['house_Type', 'plot_Number']; 
    
      if (allowedColumns.includes(e.column.dataField)) {
        e.event.preventDefault(); 
    
        // const cellData = e.data;  // Access the entire row data
        this.selectedCellValue = e.component.cellValue(e.rowIndex, e.columnIndex);
        this.selectedRowData = e.data;
       
        this.contextMenuTarget = e.event.target;
        this.isContextMenuVisible = true;
      } else {
        this.isContextMenuVisible = false;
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
    extractThierdValue(displayValue: string | null | undefined): string | null {
      if (typeof displayValue === 'undefined' || displayValue === null || displayValue.startsWith('0;')) {
        return null;
      }
      const parts = displayValue.split(';');
      return parts.length > 2 ? parts[2] : null;
    }
    getStatus(displayValue: string | null | undefined): string | null {
      if (typeof displayValue === 'undefined' || displayValue === null || displayValue.trim() === '') {
        return null;
      }
      const parts = displayValue.split(';');
      return parts.length > 0 ? parts[0] : null;
    }
    ngAfterViewInit(){
      // this.dataGrid.instance.columnOption('plotid', 'visible', false);

    const dataGridElement = this.dataGrid.instance.element();
    // this.hidePlotIdColumn();
    dataGridElement.addEventListener('touchmove', (args: any) => {
      const event = args.touches[0],
        element = document.elementFromPoint(event.clientX, event.clientY),
        cellInfo = this.cellInfos.filter((x: any) => x.cellElement === element)[0];
      if (cellInfo) {
        this.selectedRange.endRowIndex = cellInfo.rowIndex;
        this.selectedRange.endColumnIndex = cellInfo.columnIndex;
        this.showSelection(this.dataGrid.instance, this.selectedRange);
      }
    });
    // setTimeout(() => {
    //   this.adjustTextareaHeight(this.textArea?.instance);
    // }, 500);
  }
  hidePlotIdColumn(): void {
    this.dataGrid.instance.columnOption('Plotid', 'visible', false);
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
  ShowCustomer() {
    this.loadCustemerVisible = true;
  }


 
  onShowingToolTip(){

  }
  // onCellClick(e: CellClickEvent): void {
  //   // 1) If user clicked outside data rows (header, group footer, etc.), do nothing special.
  //   if (!e || e.rowType !== 'data') {
  //     return;
  //   }
  
  //   this.selectedCell = {
  //     rowIndex: e.rowIndex,
  //     columnIndex: e.columnIndex,
  //   };
  //   this.leftClickedCell = {
  //     rowIndex: e.rowIndex,
  //     columnIndex: e.columnIndex,
  //     value: e.value,
  //     columnName: e.column.dataField,
  //   };
  //   this.selectedCellValue = e.value; // Store the clicked cell's value
  
  //   // 2) Only handle left mouse clicks:
  //   if (e.event && e.event.button !== 0) return;
  
  //   // 3) Skip if it's a command column or has no dataField:
  //   const column = e.column as any;
  //   if (!column.dataField || column.command) return;
  
  //   // 4) Skip certain columns:
  //   if (['plot_ref', 'house_name', 'plot_id'].includes(column.dataField)) {
  //     return;
  //   }
  
  //   // 5) Get the cell value as string:
  //   const cellValue = e.value;
  //   if (cellValue === undefined || cellValue === null) return;
  //   const cellStr = cellValue.toString().trim();
  //   if (!cellStr) return; // empty cell
  
  //   // A) If the cell starts with '0', handle zero-cell toggling:
  //   if (cellStr.startsWith('0')) {
  //     this.handleToggleZeroCell(e);
  //     return;
  //   }
  
  //   // B) If the cell does NOT start with '0', clear any zero highlights if we were in zero mode:
  //   if (this.isSelectingZeros) {
  //     this.clearAllSelections(e.component);
  //     this.isSelectingZeros = false;
  //   }
  
  //   // --- Below is your existing logic to highlight all cells sharing the same second piece. ---
  //   const parts = cellStr.split(';');
  //   if (parts.length < 2) {
  //     // No second piece found
  //     return;
  //   }
  //   const matchKey = parts[2].trim();
  
  //   // Clear existing highlights (if any leftover)
  //   this.clearAllSelections(e.component);
  
  //   // Highlight all cells in the grid that share the same second piece:
  //   const rows = e.component.getVisibleRows();
  //   const columns = e.component
  //     .getVisibleColumns()
  //     .filter((col) => !(col as any).command);
  
  //   rows.forEach((row, rowIndex) => {
  //     columns.forEach((col, colIndex) => {
  //       const val = e.component.cellValue(rowIndex, colIndex);
  //       if (val) {
  //         const valStr = val.toString().trim();
  //         const valParts = valStr.split(';');
  //         const valSecond = valParts[2]?.trim() || '';
  //         if (valSecond === matchKey) {
  //           const cellElem = e.component.getCellElement(rowIndex, colIndex);
  //           if (cellElem) {
  //             cellElem.classList.add('cell-selected');
  //             this.data.push({
  //               rowIndex,
  //               columnIndex: colIndex,
  //               cellValue: valStr,
  //             });
  //           }
  //         }
  //       }
  //     });
  //   });
  
  //   // Show your popup if status != '0'
  //   this.status = this.getStatus(e.displayValue);
  //   if (this.status !== '0') {
  //     this.popupData = e.displayValue;
  //     this.isDoubleClickPopupVisible = true;
  //   }
  
  //   // Extract and use the cell value
  //   const cellContent = e.value; // This is the cell value
  //   console.log('Cell Content:', cellContent);
  //   this.useCellContent(cellContent);
  // }
  
  onCellClick(e: CellClickEvent): void {
    if (!e || e.rowType !== 'data') {
      return;
    }

    this.selectedCell = {
      rowIndex: e.rowIndex,
      columnIndex: e.columnIndex,
    };
  
    this.leftClickedCell = {
      rowIndex: e.rowIndex,
      columnIndex: e.columnIndex,
      value: e.value,
      columnName: e.column.dataField,
    };
  
    this.selectedCellValue = e.value;
  
    // Only handle left mouse clicks
    if (e.event && e.event.button !== 0) return;
  
    const column = e.column as any;
    if (!column.dataField || column.command) return;
  
    // Ignore certain columns
    if (['plot_Number', 'house_Type', 'plot_id'].includes(column.dataField)) {
      return;
    }
  
    // Store selected column headers
    if (!this.selectedColumns.includes(column.dataField)) {
      this.selectedColumns.push(column.dataField);
    }
  
    // Get the cell value
    const cellValue = e.value;
    if (cellValue === undefined || cellValue === null) return;
  
    const cellStr = cellValue.toString().trim();
    if (!cellStr) return;
  
    // Multi-select logic when cell content starts with "0"
    if (cellStr.startsWith('0')) {
      const plotRef = e.component.cellValue(e.rowIndex, 'plot_ref'); // Get plot reference as a string
  
      // if (plotRef) {
      //   this.selectedPlots.push(plotRef.toString()); // Store as string
      // }
      if (plotRef) {
        const cleanedPlotRef = plotRef.toString().replace(/\s{2,}/g, ' ').trim();
        if (!this.selectedPlots.includes(cleanedPlotRef)) {
          this.selectedPlots.push(cleanedPlotRef); // Store cleaned string
        }
      }
      this.handleToggleZeroCell(e);
      return;
    }
  
    // Clear selections if not in zero mode
    if (this.isSelectingZeros) {
      this.clearAllSelections(e.component);
      this.isSelectingZeros = false;
    }
  
    // Highlight cells with the same key (if applicable)
    const parts = cellStr.split(';');
    if (parts.length < 2) return;
    const matchKey = parts[2].trim();
  
    this.clearAllSelections(e.component);
  
    const rows = e.component.getVisibleRows();
    const columns = e.component.getVisibleColumns().filter((col) => !(col as any).command);

    rows.forEach((row, rowIndex) => {
      columns.forEach((col, colIndex) => {
        const val = e.component.cellValue(rowIndex, colIndex);
        if (val) {
          const valStr = val.toString().trim();
          const valParts = valStr.split(';');
          const valSecond = valParts[2]?.trim() || '';
          if (valSecond === matchKey) {
            const cellElem = e.component.getCellElement(rowIndex, colIndex);
            if (cellElem) {
              cellElem.classList.add('cell-selected');
              this.data.push({
                rowIndex,
                columnIndex: colIndex,
                cellValue: valStr,
              });
            }
          }
        }
      });
    });
  
    // Show popup if needed
    this.status = this.getStatus(e.displayValue);
    if (this.status !== '0') {
      this.popupData = e.displayValue;
      this.isDoubleClickPopupVisible = true;
    }
  
    // Convert selectedPlots to a comma-separated string when needed
    console.log('Selected Plots:', Array.from(this.selectedPlots).join(', '));
  
    // Extract and use the cell value
    console.log('Cell Content:', cellValue);
    this.useCellContent(cellValue);
  }
  
  
  
  private handleToggleZeroCell(e: CellClickEvent): void {
    // If we were highlighting non-zero cells, clear them now and switch to zero mode
    if (!this.isSelectingZeros) {
      this.clearAllSelections(e.component);
      this.isSelectingZeros = true;
    }

    const cellStr = e.value.toString().trim();
    const existingIndex = this.data.findIndex(
      (item) => item.rowIndex === e.rowIndex && item.columnIndex === e.columnIndex && item.cellValue === cellStr,
    );
    const cellElement = e.component.getCellElement(e.rowIndex, e.columnIndex);

    // Toggle highlight
    if (existingIndex >= 0) {
      // Already highlighted => remove highlight
      if (cellElement) {
        cellElement.classList.remove('cell-selected');
      }
      this.data.splice(existingIndex, 1);
    } else {
      // Not highlighted => highlight
      if (cellElement) {
        cellElement.classList.add('cell-selected');
      }
      this.data.push({
        rowIndex: e.rowIndex,
        columnIndex: e.columnIndex,
        cellValue: cellStr,
      });
    }
  }

  useCellContent(cellContent: any): void {
    // Implement your logic to use the cell content
    console.log('Using cell content:', cellContent);
    // For example, you can store it in a property or pass it to another method
    this.selectedCellValue = cellContent;
  }

  private clearAllSelections(component: any): void {
    const selectedCells = component.element().querySelectorAll('.cell-selected');
    selectedCells.forEach((cell: Element) => {
      cell.classList.remove('cell-selected');
    });
    this.data = [];
  }

  /* ----------------------------------------------------------
     Right-click logic: onContextMenuPreparing
     ---------------------------------------------------------- */
     onContextMenuPreparing(e: any): void {
    
      if ((!e.row || e.row.rowType !== 'data') && this.MainGrid.instance.getVisibleRows().length === 0) {
        e.items = [
          {
            text: 'Add New Plot',
            icon: 'add',
            onItemClick: () => this.ShowAddNewPlot(event)
          }
        ];
        return;
      }
      if (!this.selectedCell) {
        e.cancel = true;
        return;
      }
      // 1) Only if it's a data row:
      if (!e.row || e.row.rowType !== 'data') {
        e.cancel = true;
        return;
      }
      
      // Row data
      const rowData = e.row.data;
    
      // 2) The cell value
      const dataField = e.column?.dataField;
      if (!dataField) {
        e.cancel = true;
        return;
      }
    
      const cellVal = rowData[dataField];
      if (!cellVal) {
        // Empty => no menu
        e.cancel = true;
        return;
      }
       // const containsOne = cellVal.split(';').pop()?.trim() === '1';
      const lastPart = cellVal.split(';').pop()?.trim();
      const FirstPart = cellVal.split(';')[0]?.trim();
      const showDeleteReminder = lastPart === '1';
      const showAddReminder = lastPart === '0';
      const showDeletecallOff = FirstPart === '4';
      const cellStr = cellVal.toString().trim();
      this.selectedZeroCells = [];
  // if (this.data && this.data.length > 0) {
  //   this.data.forEach((selected) => {
  //     const cellParts = selected.cellValue.split(';');
  //     if (cellParts[0]?.trim().startsWith('0')) {
  //       this.selectedZeroCells.push(selected);
  //     }
  //   });
  // }
  if (this.data && this.data.length > 0) {
    this.data.forEach((selected) => {
      // Split on semicolons
      const cellParts = selected.cellValue.split(';');
  
      // Check if the first part starts with '0'
      if (cellParts[0]?.trim().startsWith('0')) {
        // Push ONLY the second part into selectedZeroCells
        const secondPart = cellParts[1];
        this.selectedZeroCells.push(secondPart);
      }
    });
  }
  
  // 3) If no selected zero cells, do not show the menu
  if (this.selectedZeroCells.length === 0 && cellStr.startsWith('0')) {
    e.cancel = true;
    return;
  }
      // 3) If this column is one of your "plot" columns
      if (['plot_Number', 'house_Type', 'plot_id'].includes(dataField)) {
        // Example: override the items or insert a special "Edit Plot" item
        // that receives the rowData:
        //  e.items = this.contextMenuForPlot
        this.selectedRows = this.copiedRows;
        const multipleRowsSelected = this.selectedRows.length > 1;
        e.items = [
          { text: 'Add New Plot', icon: 'addtableheader', onItemClick: () => this.ShowAddNewPlot(event) },
          { text: 'Edit Plot', icon: 'edittableheader', onItemClick: () => this.ShowEditPlot(event) },
          multipleRowsSelected ? { text: 'Add Plot Service', icon: 'increaseindent', onItemClick: () => this.ShowAddServiceMultiplePlot(event) } : null,
          { text: 'Delete Plot', icon: 'trash', onItemClick: () => this.ShowDeletePlot(event, this.loadOptions) },
          { text: 'Add Snag', icon: 'add', onItemClick: () => this.ShowAddSnagCalloff(event) },
          { text: 'Edit Colours', icon: 'palette', onItemClick: () => this.showColorService(event) },
          { text: 'Audit Log', icon: 'info', onItemClick: () => this.ShowAuditLogCalloff(event) }
      ].filter(Boolean); 
      return;
      }
  
      // 4) If the cell's content starts with '0'
      if (cellStr.startsWith('0')) {
        // If we've highlighted some NON-zero cell earlier
        // (i.e., isSelectingZeros = false, and we have non-empty this.data)
        if (!this.isSelectingZeros && this.data && this.data.length > 0) {
          // Show your "selected" menu items,
          // passing rowData to the handler if needed.
          this.rightClickedCell = {
            rowIndex: e.rowIndex,
            columnIndex: e.columnIndex,
            value: e.row.data[e.column.dataField],
            columnName: e.column.dataField,
          };
          e.items = [
            {
              text: 'Add to Current Call off',
              icon: 'add',
              onItemClick: () => this.AddtoCurrentCalloff(rowData),
            },
            // or spread your existing this.SelectedtMenuItems, 
            // if they also need `rowData` passed in, do similarly:
            // ...this.SelectedtMenuItems.map(item => ({ 
            //   ...item, 
            //   onItemClick: () => item.onItemClick(rowData) 
            // })),
          ];
        } else {
          // Otherwise keep existing zeroStartMenuItems
      
          e.items = this.zeroStartMenuItems;

        }
        return;
      }
    
      // e.items = this.contextMenuForOtherColumns;
      e.items = [
        { text: 'Edit Call off', icon: 'edit', onItemClick: () => this.EditCalloff(e.row.data) },
        showAddReminder && { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(e.row.data) },
        showDeleteReminder && { text: 'Delete Reminder', icon: 'trash', onItemClick: () => this.DeleteReminder(e.row.data) },
        showDeletecallOff && { text: 'Delete Call Off', icon: 'clear', onItemClick: () => this.DeleteCalloff(e.row.data) },
        { text: 'Add/Edit Note', icon: 'plus', onItemClick: () => this.ShowAddEditNote(e.row.data) },
      ].filter(Boolean); // Removes 'false' entries if 'containsOne' is true
    
    }
  // onContextMenuPreparing(e: any): void {
  //   // 1) If no cell is highlighted, cancel the context menu
  //   // if (!this.selectedCell) {
  //   //   e.cancel = true;
  //   //   return;
  //   // }

  //   // Ensure it's a valid data row
  //   if (!e.row || e.row.rowType !== 'data') {
  //     e.cancel = true;
  //     return;
  //   }

  //   const rowData = e.row.data;
  //   const dataField = e.column?.dataField;
  //   if (!dataField) {
  //     e.cancel = true;
  //     return;
  //   }

  //   const cellVal = rowData[dataField];
  //   if (!cellVal) {
  //     e.cancel = true;
  //     return;
  //   }

  //   // Extract cell value parts
  //   const parts = cellVal.split(';');
  //   const firstPart = parts[0]?.trim(); // First part of the value
  //   const lastPart = parts[parts.length - 1]?.trim(); // Last part of the value

  //   const showDeleteReminder = lastPart === '1';
  //   const showAddReminder = lastPart === '0';
  //   const showDeleteCallOff = firstPart === '4';

  //   const cellStr = cellVal.toString().trim();

  //   // 2) Reset selectedZeroCells and collect selected cells that start with '0'
  //   this.selectedZeroCells = [];
  //   if (this.data && this.data.length > 0) {
  //     this.selectedZeroCells = this.data.filter(selected =>
  //       selected.cellValue.split(';')[0]?.trim().startsWith('0')
  //     );
  //   }

  //   // 3) If no selected zero cells and clicked cell does not start with '0', cancel menu
  //   if (this.selectedZeroCells.length === 0 && !cellStr.startsWith('0')) {
  //     e.cancel = true;
  //     return;
  //   }

  //   // 4) Default context menu
  //   e.items = [
  //     { text: 'Edit Call off', icon: 'edit', onItemClick: () => this.EditCalloff(e.row.data) },
  //     showAddReminder && { text: 'Add Reminder', icon: 'bell', onItemClick: () => this.AddReminder(e.row.data) },
  //     showDeleteReminder && { text: 'Delete Reminder', icon: 'trash', onItemClick: () => this.DeleteReminder(e.row.data) },
  //     showDeleteCallOff && { text: 'Delete Call off', icon: 'trash', onItemClick: () => this.DeleteCalloff(e.row.data) },
  //     { text: 'Add/Edit Note', icon: 'plus', onItemClick: () => this.ShowAddEditNote(e.row.data) },
  //   ].filter(Boolean); // Removes 'false' entries when conditions are not met
  // }
  serviceColumns: string[] = [];

  private extractServiceColumns(data: any[]): string[] {
    if (!data || data.length === 0) return [];
    const firstRow = data[0];
    return Object.keys(firstRow).filter(key => 
      !['plotid', 'plot_Number', 'house_Type'].includes(key)
    );
  }

  private extractColorFromValue(value: string): { primary: string; secondary: string } {
    if (!value || typeof value !== 'string') {
      return { primary: '#CCCCCC', secondary: '#FFFFFF' };
    }
    const parts = value.split(':');
    if (parts.length < 2) {
      return { primary: '#CCCCCC', secondary: '#FFFFFF' };
    }
    const colorPart = parts[1];
    const colors = colorPart.split(',').map(c => c.trim());
    return {
      primary: colors[0] || '#CCCCCC',
      secondary: colors[1] || '#FFFFFF'
    };
  }





  detectServiceColumns() {
    const serviceColumns = this.extractServiceColumns(this.gridDataSource);
    
    // Create columns configuration
    const columns = serviceColumns.map(columnName => ({
        dataField: columnName,
        caption: columnName,
        headerCellTemplate: (container: any) => {
            const template = this.addColorFilterToHeader(columnName, this.dataGrid);
            if (typeof template === 'string') {
                container.text(template);
            } else if (template.template) {
                template.template(container);
            }
        }
    }));

    // Update the grid with new columns
    if (this.dataGrid && this.dataGrid.instance) {
        this.dataGrid.instance.option('columns', columns);
    }
  }
  objectKeys(obj: any): string[] {
    return Object.keys(obj);
  }

    AddtoCurrentCalloff(selectedRow: any): void {
    
      if (!this.leftClickedCell && !this.rightClickedCell) {
        console.error('No cell clicked.');
        return;
      }
      const RightClickValue = this.rightClickedCell.value;
      const callOffId = this.selectedCellValue; // Extract call-off ID
      const plotId = selectedRow.plotid.toString(); // Get the plot ID from the selected row
      const columnName = this.rightClickedCell ? this.MainGrid.instance.getVisibleColumns()[this.rightClickedCell.columnIndex].dataField : null;
      this.CallOffUpdate(callOffId,RightClickValue, plotId, columnName);
      if (!columnName) {
        console.error('Column name is undefined');
        return;
      }
    }
    
    CallOffUpdate(callOffId: string,targetCell:string ,plotId: string, columnName: string): void {

      this._EditSiteAppServiceProxy.updateCallOffForPlot(callOffId,targetCell, plotId, columnName)
        .subscribe({
          next: (response) => {
            this._schedulerCommandService.ShowMessage('Call Off updated successfully!', MessagesTypes.success);
    
            // Refresh Grid after successful update
            if (this.MainGrid?.instance) {
              this.MainGrid.instance.refresh();
            }
          },
          error: (error) => {
            console.error('Failed to update Call Off:', error);
    
            // Improved error handling
            const errorMessage = error?.error?.message || 
                                 (error?.status === 404 ? 'API endpoint not found.' : 'An unexpected error occurred while updating Call Off.');
                                 
            this._schedulerCommandService.ShowMessage(errorMessage, MessagesTypes.error);
          },
        });
    }
    

 

  /* Toggle highlighting of a single cell if it starts with 0 */
  private handleToggleHighlight(component: any, rowIndex: number, columnIndex: number, cellStr: string): void {
    const existingIndex = this.data.findIndex((item) => item.rowIndex === rowIndex && item.columnIndex === columnIndex);
    const cellElement = component.getCellElement(rowIndex, columnIndex);

    // If it's already highlighted, remove highlight
    if (existingIndex >= 0) {
      if (cellElement) {
        cellElement.classList.remove('cell-selected');
      }
      this.data.splice(existingIndex, 1);
    } else {
      // Otherwise, highlight just this cell
      cellElement?.classList.add('cell-selected');
      this.data.push({
        rowIndex,
        columnIndex,
        cellValue: cellStr,
      });
    }
  }

  /* -----------------------------------------------------------
     PART 2: onContextMenuPreparing
     ----------------------------------------------------------- */



  isValidCell(value: any): boolean {
    //;
    if (
      value === null ||
      value === undefined ||
      value.toString().trim() === '' ||
      value.toString().trim().startsWith('0')
    ) {
      return false; // Reject empty or whitespace-only content
    }

    // Reject values starting with the pound sign (£)
    return !value.toString().trim().startsWith('£');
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
          if (cellElement && !cellElement.classList.contains('cell-selected')) {
            cellElement.classList.add('cell-selected');
            this.data.push({
              rowIndex,
              columnIndex,
              cellValue: value,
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
      extractUniqueColors() {
        // Check if data exists and has at least one entry
        if (!this.data || this.data.length === 0) {
          console.warn("extractUniqueColors: No data available to extract colors.");
          return;
        }
      
        // Get the first row to check available columns
        const firstRow = this.data[0];
        if (!firstRow) return;
      
        // Process each column that isn't a fixed column
        Object.keys(firstRow).forEach((key) => {
          if (!["plotid", "plot_Number", "house_Type"].includes(key)) {
            const uniqueColors = new Set<string>();
      
            // Process each row
            this.data.forEach(row => {
              const value = row[key];
              if (typeof value === 'string') {
                // Format is now: status;callref;price;date;complete;assigned
                // We don't extract colors from the cell values anymore
                // Colors come from extraInfo in the header
                if (this.colorMapping && this.colorMapping[key]) {
                  const colors = this.colorMapping[key].split(',');
                  colors.forEach(color => {
                    if (color) uniqueColors.add(color.trim());
                  });
                }
              }
            });
      
            // Only set the colors if we found any
            if (uniqueColors.size > 0) {
              this.colorFilters[key] = Array.from(uniqueColors);
            }
          }
        });
      
        console.log("Extracted Colors:", this.colorFilters);
      }
      
      showTooltip(event: any) {
        this.tooltipContent = `
          <div style="color: #fff; background-color: ${this.getPopupBackgroundColor()}; padding: 5px; border-radius: 5px;">
            <strong>Calloff Ref:</strong> ${this.selectedRowData.calloffRef} <br>
            <strong>Status:</strong> <span style="color: ${this.getStatusColor(this.selectedRowData.status)}">
              ${this.getStatusDescription(this.selectedRowData.status)}
            </span>
          </div>
        `;
        this.tooltipVisible = true;
      }
      
      getStatusColor(status: number): string {
        const colors: Record<number, string> = {
          0: '#ff0000',  // Red for unassigned
          6: '#00ff00',  // Green for assigned
          8: '#64C864',  // Dark green for confirmed
          10: '#c8c8ff', // Purple for complete
        };
        return colors[status] || '#000';
      }
      

    //  onCellPrepared(e: CellPreparedEvent): void {
    //   if (e.rowType === 'data' && this.selectedCell) {
    //     if (
    //       e.rowIndex === this.selectedCell.rowIndex &&
    //       e.columnIndex === this.selectedCell.columnIndex
    //     ) {
    //       // Check if cellElement is valid
    //       if (e.cellElement) {
    //         // Add the CSS class to highlight the selected cell
    //         e.cellElement.classList.add('cell-selected');
    //       }
    //     } else {
    //       if (e.cellElement) {
    //         // Remove the class from non-selected cells
    //         e.cellElement.classList.remove('cell-selected');
    //       }
    //     }
    //   }}
    onCellPrepared(e: CellPreparedEvent): void {
      if (e.rowType === 'data') {
        const columnField = e.column?.dataField;
        const property = e.data[columnField];
    
        if (property && typeof property === 'string' && property.includes(':')) {
          const colorIds = property.split(':')[1]?.split(',') || [];
    
          // Add colored dots dynamically
          const colorContainer = document.createElement('div');
          colorContainer.style.display = 'flex';
          colorContainer.style.alignItems = 'center';
          colorContainer.style.gap = '4px';
    
          colorIds.forEach(colorId => {
            const colorDot = document.createElement('span');
            colorDot.style.width = '12px';
            colorDot.style.height = '12px';
            colorDot.style.borderRadius = '50%';
            colorDot.style.backgroundColor = this.getColorFromId(colorId.trim());
            colorContainer.appendChild(colorDot);
          });
    
          if (e.cellElement) {
            e.cellElement.innerHTML = ''; // Clear default content
            e.cellElement.appendChild(colorContainer);
          }
        }
      }
    }
    

    
    
    // Convert color ID to actual color
    getColorFromId(colorId: string): string {
      const colorMap: Record<string, string> = {
        '22': '#ff0000', // Red
        '16': '#00ff00', // Green
        '28': '#0000ff', // Blue
        '34': '#ffff00', // Yellow
      };
      return colorMap[colorId] || '#ccc'; // Default color
    }
    
      onSiteBoxValueChanged(e: any){
        this.siteData.site_name = e.value;
      }
      onsite_address_1ValueChanged(e: any){
        this.siteData.site_address_1 = e.value?.trim() || ' ';
      }
      onsite_address_2ValueChanged(e: any){
        this.siteData.site_address_2 = e.value?.trim() || ' ';
      }
      onsite_address_3ValueChanged(e: any){
        this.siteData.site_address_3 = e.value?.trim() || ' ';
      }
      onsite_address_4ValueChanged(e: any){
        this.siteData.site_address_4 = e.value?.trim() || ' ';
      }
      onsite_address_5ValueChanged(e: any){
        this.siteData.site_address_5 = e.value?.trim() || ' ';
      }
      onsite_purchase_orderValueChanged(e: any){
        this.siteData.purchase_order = e.value;
      }

      onsite_StartDateValueChanged(e: any) {
        if (e.value) {
          this.siteData.date_start = DateTime.fromJSDate(new Date(e.value)); // Ensure proper conversion
        } else {
          this.siteData.date_start = null; // Handle null case properly
        }
      }
      onSiteNotesValueChanged(e: any){
        this.siteData.notes_site = e.value;
      }
      oncalloff_noticeValueChanged(e: any){
        this.siteData.calloff_notice = e.value;
      }
      onsiteCompleteByValueChanged(e: any) {
        if (e.value) {
          this.siteData.date_complete = DateTime.fromJSDate(new Date(e.value));
        } else {
          // Default to a valid fallback date (instead of null)
          this.siteData.date_complete = DateTime.fromISO('1900-01-01T00:00:00');
        }
      }
    //   onsiteCompleteByValueChanged(e: any) {
    //     if (e.value) {
    //         this.siteData.date_complete = DateTime.fromJSDate(e.value); // Store as DateTime
    //     } else {
    //         // Set to a minimum date instead of null
    //         this.siteData.date_complete = DateTime.fromISO('1900-01-01T00:00:00'); 
    //     }
    // }
      formatDateCustom(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const seconds = String(date.getSeconds()).padStart(2, '0');
      
        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      }
      saveOrUpdateSite()
      {
        if (this.IsEditSite) {
          this.updateSite(); // Call update function when editing
      } else {
          this.saveNewSite(); // Call save function when adding a new site
      }
      }
      saveNewSite(): void {
        if (!this.siteData.site_name ) {
            // this.notify.warn('Site name cannot be empty.');
            this._schedulerCommandService.ShowMessage('Site name cannot be empty.', MessagesTypes.warning);
            return;
        }
        if (!this.siteData.site_address_1 || 
          !this.siteData.site_address_2 || 
          !this.siteData.site_address_3 || 
          !this.siteData.site_address_4 || 
          !this.siteData.site_address_5) {
          // this.notify.warn('All address fields are required.');
          this._schedulerCommandService.ShowMessage('All address fields are required.', MessagesTypes.warning);
          return;
      }

    this.siteData.customerid = this.customerId;
    this._EditSiteAppServiceProxy.SaveNewSite(this.siteData).subscribe({
      next: (response: any) => {
        this._schedulerCommandService.ShowMessage('Site added successfully', MessagesTypes.success);
        this.newSiteId = response.result;
        this.router.navigate(['/app/main/editSite'], {
          queryParams: { siteId: this.newSiteId, IsEditSite: (this.IsEditSite = true) },
        });
      },
      error: (err) => {
        console.error('Error saving site:', err);
        this._schedulerCommandService.ShowMessage('Failed to add site. Please try again.', MessagesTypes.error);
      },
    });
  }
  isValidDate(date: any): boolean {
    return date && DateTime.fromISO(date).isValid;
  }
  updateSite(): void {
    // Validation Checks
    if (!this.siteData.site_name?.trim()) {
      this._schedulerCommandService.ShowMessage('Site name is required.', MessagesTypes.warning);
      return;
    }

    if (!this.siteData.site_address_1?.trim()) {
      this._schedulerCommandService.ShowMessage('Site address is required.', MessagesTypes.warning);
      return;
    }
    this.siteData.site_name = this.IsEditSite
      ? this.gridDataSourceCustomerName?.length
        ? this.gridDataSourceCustomerName[0]?.company?.trim()
        : this.gridDataSource[0]?.company?.trim()
      : this.customerName;

        this.siteData.site_address_1 = this.gridDataSource[0]?.site_address_1?.trim() || '';
        this.siteData.site_address_2 = this.gridDataSource[0]?.site_address_2?.trim() || '';
        this.siteData.site_address_3 = this.gridDataSource[0]?.site_address_3?.trim() || '';
        this.siteData.site_address_4 = this.gridDataSource[0]?.site_address_4?.trim() || '';
        this.siteData.site_address_5 = this.gridDataSource[0]?.site_address_5?.trim() || '';
    
        this.siteData.purchase_order = this.gridDataSource[0]?.purchase_order?.trim() || '';
        this.siteData.calloff_notice = this.gridDataSource[0]?.calloff_notice || 0;
  
        this.siteData.notes_internal= this.tabs.find(t => t.label === 'Original')?.content,
        this.siteData.notes_preplaster= this.tabs.find(t => t.label === 'Pre Plaster')?.content,
        this.siteData.notes_ext_frames= this.tabs.find(t => t.label === 'Ext Frames')?.content,
        this.siteData.notes_int_frames=this.tabs.find(t => t.label === 'Int Frames')?.content,
        this.siteData.notes_Sanitary= this.tabs.find(t => t.label === 'Sanitary')?.content,
        this.siteData.notes_part_skiting= this.tabs.find(t => t.label === 'Part L Skirt')?.content,

          this._EditSiteAppServiceProxy
          .UpdateSite(this.siteData)
          .subscribe({
              next: (response: any) => { 
                  this._schedulerCommandService.ShowMessage('Site updated successfully', MessagesTypes.success);
              },
              error: (err) => {
                  console.error('Error saving site:', err);
                  this._schedulerCommandService.ShowMessage('Failed to update site. Please try again.', MessagesTypes.error);
              }
          });
        
    }

    processData(data: any[]) {
      this.columnColorIds = {};
  
      data.forEach((row) => {
        Object.keys(row).forEach((column) => {
          if (typeof row[column] === 'string' && row[column].includes(':')) {
            const parts = row[column].split(':');
            if (parts.length > 1) {
              const colorIds = parts[1].split(',').map((id) => id.trim());
              if (!this.columnColorIds[column]) {
                this.columnColorIds[column] = new Set();
              }
              colorIds.forEach((id) => this.columnColorIds[column].add(id));
            }
          }
        });
      });
  
      this.ColordataSource = data;
    }
    getColorIds(column: string): string {
      return this.columnColorIds[column] ? Array.from(this.columnColorIds[column]).join(', ') : '';
    }
    GetSiteDetails(siteid: string) {
        this._EditSiteAppServiceProxy
            .GetSiteDetails(siteid)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.gridDataSource = itemsArray.map((item) => item.site);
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
                      staffNumber:'',
                      site: '',
                      endDate: new Date(),
                      typeId: 1,
                      startDate: new Date(),
                      datescheduled: DateTime.fromJSDate(new Date()),
                      callRef: 0,
                      jobNotes: '',
                      noOfStaff: 1,
                      requestBy: '',
                      otherJobs: '',
                      otherPrice: 0,
                      percentageOfDay: 85,
                      fitToCancellation: false,
                      duration: 85,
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
                      sitetext:'',
                      job_notes:'',
                      next_available:'',
                      customerName:'',
                      address:'',
                      Reason:'',
                      plot_description:'',
                      service_description:'',
                      description:'',
                      notesprice:0,
                      totalValue:0,
                      targetCellData: '',
                      targetCellsData: [],
                    };
                    this.reminderData = {
                      targetDate: new Date(),
                      staffId: 0,
                      staffNumber: '',
                      percentageOfDay: 85,
                      siteid: this.siteId,
                      totalValue: 0,
                      callRef: 0,
                      noOfStaff: 1,
                      requestBy: '',
                      remindEveryDay: false,
                      plots: '',
                      services: null,
                      am: false,
                      status: 0,
                      notes: '',
                      start_time: 0,
                      colors: '',
                      index_staff_qty: 0,
                      requestedBy: '',
                      sitetext: '',
                      reminderMessage: '',
                      next_available: '',
                    };
                    
                  this.customerId = this.gridDataSource[0]?.customerid;
                  this.GetCustomerName(this.customerId);
                   this.siteData.customerid =  this.gridDataSource[0]?.customerid;
                   this.siteData.id = Number(this.siteId);
                   this.siteData.customerid = Number(this.siteId);
                   this.siteData.company = this.gridDataSource[0]?.site_name?.trim();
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
    GetCustomerName(customerId: string)
    {
     this._EditSiteAppServiceProxy
            .GetCustomerName(customerId)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    // console.log(itemsArray, "itemsArray66");
                    this.gridDataSourceCustomerName = itemsArray.map((item) => item.customer);
                    // console.log(this.gridDataSourceCustomerName, "this.gridDataSourceCustomerName");
                  
                },
            });
    }
    UpdateSiteDetails(siteid: string) {
      this._EditSiteAppServiceProxy
          .GetSiteDetails(siteid)
          .pipe()
          .subscribe({
              next: (response) => {
                  const itemsArray = response.body.result.items;
                  this.gridDataSource = itemsArray.map((item) => item.site);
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
                    staffNumber:'',
                    site: '',
                    endDate: new Date(),
                    typeId: 1,
                    startDate: new Date(),
                    datescheduled: DateTime.fromJSDate(new Date()),
                    callRef: 0,
                    jobNotes: '',
                    noOfStaff: 1,
                    requestBy: '',
                    otherJobs: '',
                    otherPrice: 0,
                    percentageOfDay: 85,
                    fitToCancellation: false,
                    duration: 85,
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
                    service_description:'',
                    description:'',
                    notesprice:0,
                    totalValue:0,
                    targetCellData: '',
                    targetCellsData: [],
                  };
                  
                  this.customerId = this.gridDataSource[0]?.customer_id;
                  // this.GetCustomerName(this.customerId);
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
  deleteReminder(calloff: number) {
    this._EditSiteAppServiceProxy
      .DeleteReminder(calloff)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
        },
      });
  }
  deleteCalloff(calloff: number) {
    this._EditSiteAppServiceProxy
      .DeleteCallOff(calloff)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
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
  fullDescription: string = '';

  showFullDescription(description: string): void {
    this.fullDescription = description;
    // this.isPopupVisible = true;
  }
  GetAuditLogForSite(siteid: string) {
    this._EditSiteAppServiceProxy
      .GetAuditLogForSite(siteid)
      .pipe()
      .subscribe({
        next: (response) => {
          const itemsArray = response.body.result.items;
          // console.log(itemsArray, "itemsArrayGetSiteContact");
          this.dataSourceAuditLog = itemsArray.map((item) => item.calloff);
          console.log(this.SiteContactDataSource, 'this.SiteContactDataSource');
        },
      });
  }
  DeletePlot(plotId: string, loadOptions: any): void {
    this._EditSiteAppServiceProxy
      .DeletePlot(plotId)
      .pipe()
      .subscribe({
        next: (response) => {
          if (response?.success) {
            console.log(response, 'response');
            this._schedulerCommandService.ShowMessage('Plot deleted successfully.', MessagesTypes.success);
            // Reload the data grid after successful deletion
          } else {
            console.log(response, 'response');
            console.error('Failed to delete plot:', response?.error);
            this.fetchData(loadOptions)
              .then(() => {
                console.log('Data grid refreshed successfully after deletion.');
              })
              .catch((error) => {
                console.error('Failed to refresh data grid:', error);
                this._schedulerCommandService.ShowMessage('Failed to refresh data grid.', MessagesTypes.error);
              });
            // this._schedulerCommand.ShowMessage('Failed to delete plot.', MessagesTypes.error);
            // this.MainGridDataSource = this.MainGridDataSource.filter((item: any) => item.plotid !== plotId);
            // this.MainGridDataSource..items  = this.MainGridDataSource.data.filter((item: any) => item.plotid !== plotId);

            this.fetchData(loadOptions)
              .then(() => {
                console.log('Data grid refreshed successfully after deletion.');
              })
              .catch((error) => {
                console.error('Failed to refresh data grid:', error);
                this._schedulerCommandService.ShowMessage('Failed to refresh data grid.', MessagesTypes.error);
              });
          }
        },
        error: (error) => {
          console.error('Error deleting plot:', error);
          this._schedulerCommandService.ShowMessage('An error occurred while deleting the plot.', MessagesTypes.error);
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
        },
      });
  }
  onShown() {
    setTimeout(() => {
      this.loadingVisible = false;
    }, 3000);
  }

  onHidden() {}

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
          console.log(itemsArray, 'GetCallOffEdit');
          this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
          console.log(this.CalloffEditDataSource, 'this.CalloffEditDataSource');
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
          console.log(itemsArray, 'GetCallOffDelete');
          this.CalloffEditDataSource = itemsArray.map((item) => item.calloff);
          console.log(this.CalloffEditDataSource, 'this.CalloffDeleteDataSource');
        },
      });
  }
  showAuditLogDrawer() {
    this.isAuditLogDrawerOpen = true;
  }

  closeAuditLogDrawer() {
    this.isAuditLogDrawerOpen = false;
  }

  toggleAuditLogDrawer() {
    this.isAuditLogDrawerOpen = !this.isAuditLogDrawerOpen;
  }
  onDrawerOptionChanged(e: any) {
    if (e.name === 'opened' && e.value === false) {
      this.closeAuditLogDrawer();
    }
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
              key: "plot_Number",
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
          console.log(itemsArray, 'itemsArraycalloff');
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
                  plot_Number: item.plot.plot_Number.trim(),
                  house_Type: item.plot.house_Type.trim(),
                  ...item.plot 
              }));

              // this.combineColumns(); 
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
          this.plotServiceDataSource = itemsArray.map((item) => item.plotService);
          // console.log(this.plotServiceDataSource, "this.plotServiceDataSource");
        },
      });
  }
  format(ratio) {
    return `Loading: ${ratio}%`;
  }

  customizeTooltip = ({ originalValue }: Record<string, string>) => ({ text: `${parseInt(originalValue)}%` });

  onGoButtonClick(): void {
    if (this.txtSearchBoxCompany.value !== '') {
      const searchBoxCompany = this.txtSearchBoxCompany.value;
    }
  }

  getColorFromExtraInfo(fieldName: string): string[] {
    if (!this.colorMapping || !this.colorMapping[fieldName]) {
      return ['#CCCCCC'];
    }

    const colors = this.colorMapping[fieldName].split(',').map(color => color.trim());
    return colors.length > 0 ? colors : ['#CCCCCC'];
  }
}
