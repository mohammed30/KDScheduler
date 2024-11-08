import { Component, Injector, OnDestroy, OnInit,ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { Customer, CustomerAppServiceProxy ,PriorityEntity} from './mainPage.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent} from 'devextreme-angular';
import { AddHouseModalComponent } from '../add-house-modal/add-house-modal.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.css'],
    providers: [ CustomerAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class MainPageComponent extends AppComponentBase implements OnInit, OnDestroy{
  @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;

    GetCustomersDataSource: any;
    trendValues: any;
    priorityEntities: PriorityEntity[];
    selectionPriorityId: number;
    colorPriority: string;
    currentCustomer: Customer;
    dataSource : DataSource
    dataSource2 : DataSource
    gridDataSource: any;
    AllFilter:boolean = true;
    ActiveCustomersFilter:boolean = false;
    InactiveCustomersFilter:boolean = false;
    CompleteSiteFilter:boolean = false;
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
      ];
    constructor(injector: Injector,private _dialog: MatDialog,private _CustomerAppServiceProxy: CustomerAppServiceProxy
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
    GetCustomersData(AllFilter:boolean = true,ActiveCustomersFilter:boolean = false,InactiveCustomersFilter:boolean = false,CompleteSiteFilter:boolean = false) {
        this._CustomerAppServiceProxy
          .GetAllCustomers(AllFilter,ActiveCustomersFilter,InactiveCustomersFilter,CompleteSiteFilter)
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
      SearchCustomers(companyName:string,siteName:string,calloff:string)  {
        this._CustomerAppServiceProxy
          .SearchCustomers(companyName,siteName,calloff)
          .pipe()
          .subscribe({
            next: (response) => {
              const itemsArray = response.body.result.items;
              this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
              console.log(this.GetCustomersDataSource,"GetCustomersDataSource");
               this.dataSource = new DataSource({
                store: new ArrayStore({
                    data: this.GetCustomersDataSource, // Correct way to assign data
                  key: "customer_id",
                }),
               
              });
            },
          });
      }
      SearchCustomersBycompanyName(companyName:string ) {
        this._CustomerAppServiceProxy
          .SearchCustomersByCompanyName(companyName,)
          .pipe()
          .subscribe({
            next: (response) => {
              const itemsArray = response.body.result.items;
              this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
              console.log(this.GetCustomersDataSource,"GetCustomersDataSource");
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
      onValueChanged({ value }: DxRadioGroupTypes.ValueChangedEvent) {
        if (value == 'All') {
          this.GetCustomersData(true,false,false,false);
        } else if (value == 'Active Customers') { 
          this.GetCustomersData(false,true,false,false);
        } else if (value == 'Inactive Customers') {
          this.GetCustomersData(false,false,true,false);
        }
        else if (value == 'Complete Site') {
          this.GetCustomersData(false,false,false,true);
        }
      }
      onEditHouseButtonClick() {

      }
      openAddWidgetModal(): void {
        const dialogRef = this._dialog.open(AddHouseModalComponent, {
          width: "30%",     
          // data: {
          //   dashboardName: this.dashboardName,
          //   application: "Angular", // or whatever application you are using
          //   pageId: this.selectedPage.id,
          // },
        });
    
        // dialogRef
        //   .afterClosed()
        //   .pipe(takeUntil(this.destroyed$))
        //   .subscribe((result) => {
        //     if (result) this.addWidget(result);
        //   });
      }
      onEditSiteButtonClick() {
        console.log("Edit Site button clicked!");
      }
      format(ratio) {
        return `Loading: ${ratio}%`;
      }
      customizeTooltip = ({ originalValue }: Record<string, string>) => ({ text: `${parseInt(originalValue)}%` });

      onGoButtonClick(): void {
        // console.log("Go button clicked!");
debugger;
          if (this.txtSearchBoxCompany.value!== '') {
            var SearchBoxCompany = this.txtSearchBoxCompany.value
            // this.SearchCustomersBycompanyName(SearchBoxCompany);
            this.SearchCustomers(SearchBoxCompany,'','');
            // "Allison"
          }
          
      }
      
        
}



