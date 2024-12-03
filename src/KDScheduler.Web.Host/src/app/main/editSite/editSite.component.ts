import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { Customer, CustomerAppServiceProxy, PriorityEntity } from './editSite.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent } from 'devextreme-angular';
import { GridData, GridDataService2 } from './grid-data.service';

@Component({
    templateUrl: './editSite.component.html',
    styleUrls: ['./editSite.component.css'],
    providers: [CustomerAppServiceProxy],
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
    gridDataSource: any;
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
        private _CustomerAppServiceProxy: CustomerAppServiceProxy,
        private _gridDataService: GridDataService2 // Ensure the private access modifier is here
    ) {
        super(injector);
        this.priorityEntities = _CustomerAppServiceProxy.getPriorityEntities();
        console.log(this.priorityEntities, "this.priorityEntities");
        this.colorPriority = this.priorities[0];
        this.selectionPriorityId = this.priorityEntities[0].id;
    }

    ngOnInit(): void {
        // this.GetCustomersData();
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
      { label: 'Ext Frames', content: 'Content for the Ext Frames tab...' },
      { label: 'Int Frames', content: 'Content for the Int Frames tab...' },
      { label: 'Sanitary', content: 'Content for the Sanitary tab...' },
      { label: 'Part L Skirt', content: 'Content for the Part L Skirt tab...' },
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
    GetCustomersData(AllFilter: boolean = true, ActiveCustomersFilter: boolean = false, InactiveCustomersFilter: boolean = false, CompleteSiteFilter: boolean = false) {
        this._CustomerAppServiceProxy
            .GetAllCustomers(AllFilter, ActiveCustomersFilter, InactiveCustomersFilter, CompleteSiteFilter)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
                    this.dataSource = new DataSource({
                        store: new ArrayStore({
                            data: this.GetCustomersDataSource,
                            key: "customer_id",
                        }),
                    });
                },
            });
    }

    SearchCustomers(companyName: string, siteName: string, calloff: string) {
        this._CustomerAppServiceProxy
            .SearchCustomers(companyName, siteName, calloff)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
                    this.dataSource = new DataSource({
                        store: new ArrayStore({
                            data: this.GetCustomersDataSource,
                            key: "customer_id",
                        }),
                    });
                },
            });
    }

    SearchCustomersBycompanyName(companyName: string) {
        this._CustomerAppServiceProxy
            .SearchCustomersByCompanyName(companyName)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
                    this.dataSource = new DataSource({
                        store: new ArrayStore({
                            data: this.GetCustomersDataSource,
                            key: "customer_id",
                        }),
                    });
                },
            });
    }

    GetSiteData(customerid: string) {
        this._CustomerAppServiceProxy
            .GetSiteData(customerid)
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    this.gridDataSource = itemsArray.map((item) => item.site);
                    this.dataSource2 = new DataSource({
                        store: new ArrayStore({
                            data: this.gridDataSource,
                            key: "siteid",
                        }),
                    });
                },
            });
    }

    onValueChanged({ value }: DxRadioGroupTypes.ValueChangedEvent) {
        if (value == 'All') {
            this.GetCustomersData(true, false, false, false);
        } else if (value == 'Active Customers') {
            this.GetCustomersData(false, true, false, false);
        } else if (value == 'Inactive Customers') {
            this.GetCustomersData(false, false, true, false);
        } else if (value == 'Complete Site') {
            this.GetCustomersData(false, false, false, true);
        }
    }

    format(ratio) {
        return `Loading: ${ratio}%`;
    }

    customizeTooltip = ({ originalValue }: Record<string, string>) => ({ text: `${parseInt(originalValue)}%` });

    onGoButtonClick(): void {
        debugger;
        if (this.txtSearchBoxCompany.value !== '') {
            const searchBoxCompany = this.txtSearchBoxCompany.value;
            this.SearchCustomers(searchBoxCompany, '', '');
        }
    }
}
