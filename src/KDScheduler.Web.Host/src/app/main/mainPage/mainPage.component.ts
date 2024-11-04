import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { Customer, CustomerAppServiceProxy ,PriorityEntity} from './mainPage.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.css'],
    providers: [ CustomerAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class MainPageComponent extends AppComponentBase implements OnInit, OnDestroy{
    GetCustomersDataSource: any;
    trendValues: any;
    priorityEntities: PriorityEntity[];
    selectionPriorityId: number;
    colorPriority: string;
    currentCustomer: Customer;
    dataSource : DataSource
    dataSource2 : DataSource
    gridDataSource: any;
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
      ];
    constructor(injector: Injector,private _CustomerAppServiceProxy: CustomerAppServiceProxy
    ) {
        super(injector);
        this.priorityEntities = _CustomerAppServiceProxy.getPriorityEntities();
        console.log(this.priorityEntities,"this.priorityEntities"); 
    this.colorPriority = this.priorities[0];
    this.selectionPriorityId = this.priorityEntities[0].id;

    }
    ngOnInit(): void {
        this.GetCustomersData() ;
        
    }

    listSelectionChanged = (e) => {
        this.currentCustomer = e.addedItems[0];
        console.log(this.currentCustomer,"this.currentCustomer");
        this.GetSiteData(this.currentCustomer.customer_id.toString());
      };
    GetCustomersData() {
        this._CustomerAppServiceProxy
          .GetAllCustomers()
          .pipe()
          .subscribe({
            next: (response) => {
              const itemsArray = response.body.result.items;
              this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
            //   console.log(this.GetCustomersDataSource,"GetCustomersDataSource");
               this.dataSource = new DataSource({
                store: new ArrayStore({
                    data: this.GetCustomersDataSource, // Correct way to assign data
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
                console.log(response.body.result.items,"response.body.result.items");
              const itemsArray = response.body.result.items;
              this.gridDataSource = itemsArray.map((item) => item.site);
              console.log(this.gridDataSource,"gridDataSource");
               this.dataSource2 = new DataSource({
                store: new ArrayStore({
                    data: this.gridDataSource, // Correct way to assign data
                  key: "siteid",
                }),
               
              });
            },
          });
      }
}


