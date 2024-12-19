import { Component, Injector, OnDestroy, OnInit, ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { map, Subject, takeUntil } from 'rxjs';
import { Customer, EditSiteAppServiceProxy, PriorityEntity } from './editSite.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent } from 'devextreme-angular';
import { GridData, GridDataService2 } from './grid-data.service';
import { ActivatedRoute, Router } from '@angular/router';
import { EditSiteRoutingModule } from './editSite-routing.module'; // Correct name here
import { truncateSync } from 'fs';
import { DxoDataSourceComponent } from '@node_modules/devextreme-angular/ui/nested';
import CustomStore from 'devextreme/data/custom_store';
import { DataSourceforGrid } from '../schedule/models/get-deleted-tasks-model';
@Component({
    templateUrl: './editSite.component.html',
    styleUrls: ['./editSite.component.css'],
    providers: [EditSiteAppServiceProxy],
    animations: [appModuleAnimation()],
})
export class EditSiteComponent extends AppComponentBase implements OnInit, OnDestroy {
  plotServiceDataSource: any[] = []; // Source for dynamic service names
  plotDataSource: any[] = []; // Data for rows in the grid
  staticColumns: any[] = []; // Static columns like plot_ref and house_name
  dynamicColumns: any[] = []; // Dynamic columns from service_name
  allColumns: any[] = []; // Combined columns for the grid
    data: GridData[] = [];
    @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;

    GetCustomersDataSource: any;
    trendValues: any;
    priorityEntities: PriorityEntity[];
    selectionPriorityId: number;
    colorPriority: string;
    currentCustomer: Customer;
   
    dataSource2: DataSource;
    gridDataSource: any[] = [];
    contextMenuItems: any[] = [];
    contextMenuTarget: string = '';
    contextMenuVisible: boolean = false;
     MainGridDataSource:  DataSourceforGrid;
    siteDataSource: any;
    loadIndicatorVisible: boolean = false;
    GdataSource : DataSource;
    GdataSourcePaging : DataSource;

    SiteContactDataSource: any;
    // plotServiceDataSource: any;
    houseDataSource: any;
    AllFilter: boolean = true;
    ActiveCustomersFilter: boolean = false;
    InactiveCustomersFilter: boolean = false;
    CompleteSiteFilter: boolean = false;
    isLoading: boolean = true;
    siteId: string = '';
    items = [{
      text: 'Add New Plot',
      // items: [
      //   { text: 'Facebook' },
      //   { text: 'Twitter' }],
    },
    { text: 'Edit Plot' },
    { text: 'Delete Plot' },
    { text: 'Add Snag' },
    { text: 'Edit Colors' },
    { text: 'Audit Log' },
    ];
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
    ];
    data2 = [
        { plotNumber: '101', houseType: 'Detached' },
        { plotNumber: '102', houseType: 'Semi-Detached' },
        { plotNumber: '103', houseType: 'Terraced' },
      ];
    
      isPopupVisible = false;
      popupData: any = null;
  tabs: { label: string; content: string; }[];
  activeTab: { label: string; content: string; };
  loadingVisible: boolean;
  totalRecords: any;
  pageSize: number = 10;
 
    constructor(
        injector: Injector,
        private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
        private _gridDataService: GridDataService2 ,
        private route: ActivatedRoute
    ) {
        super(injector);
      
    }

    ngOnInit(): void {
      this.route.queryParams.subscribe((params) => {
        const siteId = params['siteId'];
        this.siteId = siteId; 
        if (siteId) {
          // console.log('Site ID:', siteId);
          this.MainGridDataSource = new DataSourceforGrid();
          this.MainGridDataSource.key = 'plot_ref';
          this.MainGridDataSource.load = (loadOptions: any) => this.fetchData(loadOptions);
          
          this.GetSiteDetails(siteId); // Your logic to handle the siteId
          const defaultPageNumber = '1';
          const defaultPageSize = '10';
          // this.GetGridDetails(siteId);
          // this.GetGridDetails(siteId, defaultPageNumber, defaultPageSize);
          // this.GetGridDetailsPaging(siteId, defaultPageNumber, defaultPageSize);
          this.GetHouseDetails(siteId);
          this.GetSiteContact(siteId);
        } else {
          console.error('No siteId found in query parameters.');
        }
      });
        
        // this.GetSiteData('2078');
        // this.GetSiteContact('2078');
        //  this.GetPloteDetails('2078');
        //  this.GetGridDetails('2078');
        // //  this.GetPlotServiceeDetails('2078');
        // this.GetHouseDetails('2078');
        this.loadPlotServiceData();
        // this.loadPlotData();
        this.combineColumns();
        this._gridDataService.getGridData().subscribe((data) => {
            this.data = data;
        });
    }
      fetchData(loadOptions: any): Promise<any> {
        // if (loadOptions.isLoadingAll) {
        //   return this.callOffService
        //     .getDeletedCalloffs(this.getDeletedCallOffs, 1, 0)
        //     .pipe(
        //       map((response) => ({
        //         data: response.data,
        //         totalCount: response.totalCount,
        //       })),
        //     )
        //     .toPromise();
        // }
    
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
    loadPlotServiceData() {
      // Example static data for plotServiceDataSource
      this.plotServiceDataSource = [
        { plotService_id: 0, serviceID: 0, price: 0, houseID: 0, service_name: 'External Frames' },
        { plotService_id: 0, serviceID: 0, price: 0, houseID: 0, service_name: 'Internal Frames' },
        { plotService_id: 0, serviceID: 0, price: 0, houseID: 0, service_name: 'Sanitary' },
        { plotService_id: 0, serviceID: 0, price: 0, houseID: 0, service_name: 'Part-L Skirtings' },
        { plotService_id: 0, serviceID: 0, price: 0, houseID: 0, service_name: 'Door Canopies' }
      ];
  
      // Generate dynamic columns based on service_name
      this.dynamicColumns = this.plotServiceDataSource.map(service => ({
        dataField: service.service_name.trim(),
        caption: service.service_name.trim()
      }));
    }
  
    loadPlotData() {
      // Example data including plot_ref and house_name
      this.plotDataSource = [
        { plot_ref: '101', house_name: 'Detached', 'External Frames': 'Done', 'Internal Frames': 'Pending', 'Sanitary': 'Complete', 'Part-L Skirtings': 'Pending', 'Door Canopies': 'In Progress' },
        { plot_ref: '102', house_name: 'Semi-Detached', 'External Frames': 'Pending', 'Internal Frames': 'Complete', 'Sanitary': 'In Progress', 'Part-L Skirtings': 'Pending', 'Door Canopies': 'Done' },
        { plot_ref: '103', house_name: 'Terraced', 'External Frames': 'In Progress', 'Internal Frames': 'Pending', 'Sanitary': 'Done', 'Part-L Skirtings': 'Complete', 'Door Canopies': 'Pending' }
      ];
    }
   // Function to handle empty cell values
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
    onRowPrepared(e: any): void {
      // Show the loading indicator at the start
      this.showLoadPanel();
    
      try {
        if (e.rowType === 'data') {
          // Dynamically fetch all visible columns
          const visibleColumns = e.component.getVisibleColumns();
    
          visibleColumns.forEach((column) => {
            const columnField = column.dataField; // Get the column field name
            const property = e.data[columnField];
    
            if (property && typeof property === 'string' && property.includes(';')) {
              const [status, callRef, date, priority] = property.split(';');
              const cellIndex = column.visibleIndex;
              const cellElement = e.rowElement.cells[cellIndex];
    
              if (cellElement) {
                // Define styles for different statuses
                const statusStyles: Record<string, string> = {
                  '0': '#FECACA', '2': '#c8c8ff', '4': 'green',
                  '6': '#C8FFC8', '8': '#64C864', '9': '#FFC8FF',
                  '10': '#c8c8ff', '11': '#85B7F2', '7': '#c8c8ff', '5': 'blue'
                };
    
                // Apply background color
                cellElement.style.backgroundColor = statusStyles[status] || '';
    
                // Modify cell content based on status
                if (status === '0') {
                  cellElement.innerHTML = `£${callRef}`;
                } else {
                  cellElement.innerHTML = `${callRef}`;
    
                  // Create a container for date and priority
                  const datePriorityContainer = document.createElement('span');
                  datePriorityContainer.style.cssText = `
                    display: inline-flex;
                    align-items: center;
                    margin-left: 8px;
                  `;
    
                  // Add the date with styling
                  const dateSpan = document.createElement('span');
                  dateSpan.textContent = date;
                  dateSpan.style.cssText = `
                    color: #808080;
                    font-weight: bold;
                    margin-right: 4px;
                  `;
                  datePriorityContainer.appendChild(dateSpan);
    
                  // Add the priority with styled indicator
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
    
                  // Append the container to the cell
                  cellElement.appendChild(datePriorityContainer);
                }
              }
            }
          });
        }
      } catch (error) {
        console.error('Error processing rows:', error);
      } finally {
        // Hide the loading indicator after processing
        this.loadIndicatorVisible = false;
      }
    }
    
    
    
    

  
    
    
    
    
    
    onContextMenuItemClick(event: any): void {
      const action = event.itemData.action;
  
      // if (action === 'edit') {
      //   this.editRow(this.selectedRowData);
      // } else if (action === 'delete') {
      //   this.deleteRow(this.selectedRowData);
      // }
  
      // Hide the context menu
      // this.contextMenuVisible = false;
    }
    onContextMenuPreparing(event: any): void {
      if (event.row && event.row.rowType === 'data') {
        // this.selectedRowData = event.row.data; // Save selected row data
        this.contextMenuItems = [
          { text: 'Edit', action: 'edit' },
          { text: 'Delete', action: 'delete' }
        ];
  
        // this.contextMenuTarget = `#${event.component.option('id')}`;
        // this.contextMenuVisible = true;
  
        // Prevent the default context menu
        event.items = []; // Clear the default context menu items
      }
    
    }
   
    onContentReady(e: any): void {
      try {
        // Get all rows and columns of the grid
        const rows = e.component.getVisibleRows();
        const columns = e.component.getVisibleColumns();
     
        rows.forEach((row: any) => {
          if (row.rowType === 'data') {
            columns.forEach((column: any) => {
              const cellIndex = column.visibleIndex;
              const cellElement = e.element.querySelectorAll(`.dx-row[data-row-index="${row.rowIndex}"] td`)[cellIndex];
    
              if (cellElement) {
                // Access the cell content
                const cellValue = cellElement.textContent?.trim();
    
                // Apply color based on the cell value
                if (!cellValue || cellValue === '') {
                  // Empty cell: Set background color to red
                  cellElement.style.backgroundColor = 'red';
                } else {
                  // Non-empty cell: Set background color to green
                  cellElement.style.backgroundColor = 'green';
                }
              }
            });
          }
        });
      } catch (error) {
        console.error('Error updating cell colors:', error);
      }
      e.component.repaint();  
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

    
      handleCellClick(event: any): void {
        this.popupData = {
          column: event.column.dataField,
          row: event.data2,
          value: event.value,
        };
        this.isPopupVisible = true;
      }
    // GetCustomersData(AllFilter: boolean = true, ActiveCustomersFilter: boolean = false, InactiveCustomersFilter: boolean = false, CompleteSiteFilter: boolean = false) {
    //     this._CustomerAppServiceProxy
    //         .GetAllCustomers(AllFilter, ActiveCustomersFilter, InactiveCustomersFilter, CompleteSiteFilter)
    //         .pipe()
    //         .subscribe({
    //             next: (response) => {
    //                 const itemsArray = response.body.result.items;
    //                 this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
    //                 this.dataSource = new DataSource({
    //                     store: new ArrayStore({
    //                         data: this.GetCustomersDataSource,
    //                         key: "customer_id",
    //                     }),
    //                 });
    //             },
    //         });
    // }

    // SearchCustomers(companyName: string, siteName: string, calloff: string) {
    //     this._CustomerAppServiceProxy
    //         .SearchCustomers(companyName, siteName, calloff)
    //         .pipe()
    //         .subscribe({
    //             next: (response) => {
    //                 const itemsArray = response.body.result.items;
    //                 this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
    //                 this.dataSource = new DataSource({
    //                     store: new ArrayStore({
    //                         data: this.GetCustomersDataSource,
    //                         key: "customer_id",
    //                     }),
    //                 });
    //             },
    //         });
    // }

    
    GetSiteDetails(siteid: string) {
        this._EditSiteAppServiceProxy
            .GetSiteDetails(siteid)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.gridDataSource = itemsArray.map((item) => item.site);
                    // console.log(this.gridDataSource, "this.gridDataSource55");
                    this.tabs = [
                    { label: 'Original',content: this.gridDataSource[0]?.notes_internal,},
                    { label: 'Pre Plaster',content: this.gridDataSource[0]?.notes_preplaster,},
                    {label: 'Ext Frames',content: this.gridDataSource[0]?.notes_ext_frames,},
                    { label: 'Int Frames',content: this.gridDataSource[0]?.notes_int_frames,},
                    { label: 'Sanitary',content: this.gridDataSource[0]?.notes_Sanitary,},
                    { label: 'Part L Skirt',content: this.gridDataSource[0]?.notes_part_skiting,},
                    // console.log(this.gridDataSource[0]?.notes_ext_frames.toString(), "this.gridDataSource[0]?.notes_ext_frames.toString()")
                  ];
                   this.activeTab = this.tabs[0];
                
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
         
     
  
          // console.log(itemsArray, 'itemsArrayMainGridDataSource');
          // console.log(this.GdataSource, 'this.GdataSource');  
          // this.MainGridDataSource = itemsArray;

          // console.log(this.MainGridDataSource, 'this.MainGridDataSource');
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
debugger;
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
// GetPloteDetails(siteid: string) {
//   this._EditSiteAppServiceProxy
//       .GetPloteDetails(siteid)
//       .pipe()
//       .subscribe({
//           next: (response) => {
//               const itemsArray = response.body.result.items;
//               this.plotDataSource = itemsArray.map((item) => item.plot);
//               console.log(this.plotDataSource, "this.plotDataSource");
//           },
//       });
// }
GetPloteDetails(siteid: string) {
  this._EditSiteAppServiceProxy
      .GetPloteDetails(siteid)
      .pipe()
      .subscribe({
          next: (response) => {
              const itemsArray = response.body.result.items;

              // Flatten `plot` object for the grid data source
              this.plotDataSource = itemsArray.map((item) => ({
                  plot_ref: item.plot.plot_ref.trim(),
                  house_name: item.plot.house_name.trim(),
                  ...item.plot // Add any additional fields if needed
              }));

              // console.log(this.plotDataSource, "Updated plotDataSource");
              this.combineColumns(); // Recombine columns if necessary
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
        debugger;
        if (this.txtSearchBoxCompany.value !== '') {
            const searchBoxCompany = this.txtSearchBoxCompany.value;
           
        }
    }
}
