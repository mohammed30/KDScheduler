import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { Customer, EditSiteAppServiceProxy, PriorityEntity } from './editSite.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent } from 'devextreme-angular';
import { GridData, GridDataService2 } from './grid-data.service';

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
    dataSource: DataSource;
    dataSource2: DataSource;
    gridDataSource: any[] = [];

    MainGridDataSource: any[] = [];
    siteDataSource: any;
    // plotDataSource: any;
    SiteContactDataSource: any;
    // plotServiceDataSource: any;
    houseDataSource: any;
    AllFilter: boolean = true;
    ActiveCustomersFilter: boolean = false;
    InactiveCustomersFilter: boolean = false;
    CompleteSiteFilter: boolean = false;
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
    constructor(
        injector: Injector,
        private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
        private _gridDataService: GridDataService2 // Ensure the private access modifier is here
    ) {
        super(injector);
      
    }

    ngOnInit(): void {
        // this.GetCustomersData();
        this.GetSiteData('2078');
        this.GetSiteContact('2078');
         this.GetPloteDetails('2078');
        //  this.GetGridDetails('2078');
        //  this.GetPlotServiceeDetails('2078');
        this.GetHouseDetails('2078');
        this.loadPlotServiceData();
        // this.loadPlotData();
        this.combineColumns();
        this._gridDataService.getGridData().subscribe((data) => {
            this.data = data;
        });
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
      // Cell preparation logic
  onCellPrepared(e: any): void {
    if (e.rowType === 'data' && e.column) {
      const columnName = e.column.dataField;
      const cellValue = e.data[columnName];

      // Check if the cell is empty
      if (!cellValue) {
        // Fill the cell with the result of fillEmptyCell
        e.cellElement.textContent = this.fillEmptyCell(columnName, e.data);
      }
    }
  }
    // onCellPrepared(e: any): void {
    //   // Only apply styles to data cells, not header or footer cells
      
    //   if (e.rowType === 'data' && e.column) {
    //     const value = e.value;
    
    //     if (typeof value === 'string' && value.includes('/')) {
    //       // Apply blue background for values containing '/'
    //       e.cellElement.classList.add('blue-cell');
    //     } else if (typeof value === 'string' && value.startsWith('£')) {
    //       const numericValue = parseFloat(value.replace('£', ''));
    //       if (numericValue > 50) {
    //         // e.cellElement.classList.add('red-cell');
    //         e.cellElement.style.cssText = 'background-color: #ffcccc';
    //       } else if (numericValue > 20) {
    //         // e.cellElement.add('blue-cell');
    //         e.cellElement.style.cssText = 'background-color: #b3abfa';
    //       }
    //     } else {
    //       // Default cell color
    //       // e.cellElement.classList.add('default-cell');
    //       e.cellElement.style.cssText = 'background-color: white;';
    //     }
    //   }
    // }
    
    
  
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
        console.log(this.currentCustomer, "this.currentCustomer");
        this.GetSiteData(this.currentCustomer.customer_id.toString());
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

    
    GetSiteData(siteid: string) {
        this._EditSiteAppServiceProxy
            .GetSiteDetails(siteid)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.gridDataSource = itemsArray.map((item) => item.site);
                    console.log(this.gridDataSource, "this.gridDataSource55");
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
                  console.log(this.SiteContactDataSource, "this.SiteContactDataSource");
              },
          });
  }

  GetGridDetails(siteid: string) {  
    this._EditSiteAppServiceProxy
    .GetGridDetails(siteid)
    .pipe()
    .subscribe({
        next: (response) => {
            const itemsArray = response.body.result.items;
            console.log(itemsArray, "itemsArrayMainGridDataSource");
            this.MainGridDataSource = itemsArray.map((item) => item.plot);
            console.log(this.MainGridDataSource, "this.MainGridDataSource");
        },
    });
}
  GetHouseDetails(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetHouseDetails(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                this.houseDataSource = itemsArray.map((item) => item.house);
                console.log(this.houseDataSource, "this.houseDataSource");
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

              console.log(this.plotDataSource, "Updated plotDataSource");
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
              console.log(this.plotServiceDataSource, "this.plotServiceDataSource");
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
