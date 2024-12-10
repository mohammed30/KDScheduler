import { Component, Injector, OnDestroy, OnInit,ViewChild ,AfterViewInit  } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { Customer, CustomerAppServiceProxy ,PriorityEntity} from './mainPage.service';
import { log } from 'console';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent,DxPopupModule} from 'devextreme-angular';
import { AddHouseModalComponent } from '../add-house-modal/add-house-modal.component';
import { AddHouseUnderCustomerModalComponent } from '../add-houseUnderCustomer-modal/add-houseUnderCustomer-modal.component';


@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.css'],
    providers: [ CustomerAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class MainPageComponent extends AppComponentBase implements OnInit, OnDestroy,AfterViewInit{
  @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;
  @ViewChild(AddHouseModalComponent) addHouseModal: AddHouseModalComponent;
  @ViewChild(AddHouseUnderCustomerModalComponent) addHouseUnderCustomerModal: AddHouseUnderCustomerModalComponent;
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
    popupVisible = false;
    positionOf: string;
    ActiveCustomersFilter:boolean = false;
    InactiveCustomersFilter:boolean = false;
    CompleteSiteFilter:boolean = false;
    priorities = [
        'All',
        'Active Customers',
        'Inactive Customers',
        'Complete Site',
      ];
    constructor(injector: Injector,private _CustomerAppServiceProxy: CustomerAppServiceProxy,private router: Router
    ) {
        super(injector);
        this.priorityEntities = _CustomerAppServiceProxy.getPriorityEntities();
        console.log(this.priorityEntities,"this.priorityEntities"); 
    this.colorPriority = this.priorities[0];
    this.selectionPriorityId = this.priorityEntities[0].id;

    }
    ngAfterViewInit() {
      if (this.addHouseModal) {
          console.log("Modal component initialized", this.addHouseModal);
      } else {
          console.error("Modal component not found.");
      }
      if (this.addHouseUnderCustomerModal) {
        console.log("Modal add House component initialized", this.addHouseUnderCustomerModal);
    } else {
        console.error("Modal add House c component not found.");
    }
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
     
        this.openAdHouseModal();
      }
      openAdHouseModal(): void {
        this.addHouseModal.show();
        // this.addHouseModal.show();
      }
      onEditHouseCustomerClick() {
        this.openAdHouseUnderModal();
      }
      openAdHouseUnderModal(): void {
        this.addHouseUnderCustomerModal.show();
      }
      onEditSiteButtonClick() {
        this.router.navigate(['/app/main/editSite']);
       }
       showCustomersInfo() {
        debugger
        this.popupVisible = true;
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



