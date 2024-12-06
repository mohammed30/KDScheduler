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
    siteDataSource: any;
    plotDataSource: any;
    SiteContactDataSource: any;
    plotServiceDataSource: any;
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
        // this.GetPlotServiceeDetails('2078');
        this.GetHouseDetails('2078');
        this._gridDataService.getGridData().subscribe((data) => {
            this.data = data;
        });
    }
    onCellPrepared(e: any): void {
      // Only apply styles to data cells, not header or footer cells
      
      if (e.rowType === 'data' && e.column) {
        const value = e.value;
    
        if (typeof value === 'string' && value.includes('/')) {
          // Apply blue background for values containing '/'
          e.cellElement.classList.add('blue-cell');
        } else if (typeof value === 'string' && value.startsWith('£')) {
          const numericValue = parseFloat(value.replace('£', ''));
          if (numericValue > 50) {
            // e.cellElement.classList.add('red-cell');
            e.cellElement.style.cssText = 'background-color: #ffcccc';
          } else if (numericValue > 20) {
            // e.cellElement.add('blue-cell');
            e.cellElement.style.cssText = 'background-color: #b3abfa';
          }
        } else {
          // Default cell color
          // e.cellElement.classList.add('default-cell');
          e.cellElement.style.cssText = 'background-color: white;';
        }
      }
    }
    tabs = [
      { label: 'Original', content: 'Content for the Original tab...' },
      { label: 'Pre Plaster', content: 'Content for the Pre Plaster tab...' },
      {
        label: 'Ext Frames',
        content: this.gridDataSource[0]?.notes_ext_frames,
      },
      { label: 'Int Frames', content: 'Content for the Int Frames tab...' },
      { label: 'Sanitary', content: 'Content for the Sanitary tab...' },
      { label: 'Part L Skirt', content: 'Content for the Part L Skirt tab...' },
      // console.log(this.gridDataSource[0]?.notes_ext_frames.toString(), "this.gridDataSource[0]?.notes_ext_frames.toString()")
    ];
  
    activeTab = this.tabs[0];
  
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
  GetHouseDetails(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetHouseDetails(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                // console.log(itemsArray, "itemsArrayhouseDataSource");
                this.houseDataSource = itemsArray.map((item) => item.house);
                console.log(this.houseDataSource, "this.houseDataSource");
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
              // console.log(itemsArray, "plot");
              this.plotDataSource = itemsArray.map((item) => item.plot);
              console.log(this.plotDataSource, "this.plotDataSource");
          },
      });
}
GetPlotServiceeDetails(siteid: string) {
  this._EditSiteAppServiceProxy
      .GetPlotServiceeDetails(siteid)
      .pipe()
      .subscribe({
          next: (response) => {
              const itemsArray = response.body.result.items;
              console.log(itemsArray, "plotServicarr");
              this.plotServiceDataSource= itemsArray.map((item) => item.site);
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
