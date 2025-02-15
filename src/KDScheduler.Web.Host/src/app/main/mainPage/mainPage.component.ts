import { Component, Injector, OnDestroy, OnInit, ViewChild, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject } from 'rxjs';
import { map, takeUntil } from 'rxjs/operators';
import { Customer, CustomerAppServiceProxy, PriorityEntity } from './mainPage.service';
import DataSource from 'devextreme/data/data_source';
import ArrayStore from 'devextreme/data/array_store';
import { DxRadioGroupTypes } from 'devextreme-angular/ui/radio-group';
import { DxTextBoxComponent } from 'devextreme-angular';
// import { AddHouseModalComponent } from '../add-house-modal/add-house-modal.component';
// import { AddHouseUnderCustomerModalComponent } from '../add-houseUnderCustomer-modal/add-houseUnderCustomer-modal.component';
import { DeferBlockBehavior } from '@node_modules/@angular/core/testing';
import { cp } from 'fs';
import { CreateOrEditCustomerModalComponent } from '../customers/customer/create-or-edit-customer-modal.component';
import { Paginator } from 'primeng/paginator';
import { Table } from 'primeng/table';
import { CustomerComponent } from '../customers/customer/customer.component';
@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.css'],
    providers: [CustomerAppServiceProxy],
    animations: [appModuleAnimation()],
})
export class MainPageComponent extends AppComponentBase implements OnInit, OnDestroy, AfterViewInit {

    @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;
    @ViewChild('SearchBoxSite', { static: false }) txtSearchBoxSite: DxTextBoxComponent;
    @ViewChild('SearchBoxCalloff', { static: false }) txtSearchBoxCalloff: DxTextBoxComponent;
    // @ViewChild(AddHouseModalComponent) addHouseModal: AddHouseModalComponent;
    // @ViewChild(AddHouseUnderCustomerModalComponent) addHouseUnderCustomerModal: AddHouseUnderCustomerModalComponent;
    // @ViewChild('customerComponent', { static: false }) customerComponent: CustomerComponent;
 

      @ViewChild('createOrEditCustomerModal', { static: true })
      createOrEditCustomerModal: CreateOrEditCustomerModalComponent;
      @ViewChild('houseModal', { static: false }) houseModal: CreateOrEditCustomerModalComponent;
    
      @ViewChild('dataTable', { static: true }) dataTable: Table;
      @ViewChild('paginator', { static: true }) paginator: Paginator;
    currentCustomer: Customer | null = null;
    dataSource: DataSource;
    gridDataSource: DataSource;
    loadCustemerVisible: boolean = false;
    IsEditSite: boolean = false;
    popupVisible = false;
    pageSize: number = 10;
    isLoading = false;
    private destroy$ = new Subject<void>();
    colorPriority: string = 'All';  
    priorities = ['All', 'Active Customers', 'Inactive Customers', 'Complete Site'];
    priorityEntities: PriorityEntity[] = [];
    siteId: string;
    customerid: string;
    addHouseUnderCustomerModal: any;
    addHouseModal: any;
    customerId: any;
data: any;
    customerName: string;
    constructor(
        injector: Injector,
        private _customerService: CustomerAppServiceProxy,
        private router: Router
    ) {
        super(injector);
    }
//     navigateToEditSite(siteId: string): void {
//       this.router.navigate(['/app/main/editSite'], { queryParams: { siteId: siteId } });
//   }
    ngOnInit(): void {
        this.getCustomersData(true, false, false, false);
    }

    ngAfterViewInit(): void {
        console.log(this.addHouseModal ? 'AddHouseModal initialized' : 'AddHouseModal not found');
    }

    ngOnDestroy(): void {
        this.destroy$.next();
        this.destroy$.complete();
    }
    customizeTooltip = (info: { value: number }): { text: string } => {
      return { text: `${info.value}%` };
  };
  onEditHouseCustomerClick(): void {
    if (this.addHouseUnderCustomerModal) {
        this.addHouseUnderCustomerModal.show();
    } else {
        console.error('Add House Under Customer Modal component not found.');
    }
}
onEditHouseButtonClick(): void {
  if (this.addHouseModal) {
      this.addHouseModal.show();
  } else {
      console.error('Add House Modal component not found.');
  }
}
    getCustomersData(allFilter: boolean, activeFilter: boolean, inactiveFilter: boolean, completeFilter: boolean): void {
      this.isLoading = true;
      this._customerService
          .GetAllCustomers(allFilter, activeFilter, inactiveFilter, completeFilter)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
              next: (response) => {
                  this.dataSource = this.createDataSource(response.body.result.items, 'customer');
              },
              error: (err) => {
                  console.error('Error fetching customers:', err);
                  this.notify.error('Failed to load customer data.');
              },
              complete: () => {
                  this.isLoading = false;
              },
          });
  }
  
  private createDataSourceCu(itemsArray: any[], key: string): DataSource {
      return new DataSource({
        
          store: new ArrayStore({
              data: itemsArray.map((item) => item[key]),
              // key: `${key}_id`,
              key: `customerid`,
          }),
      });
  }

    private createDataSource(itemsArray: any[], key: string): DataSource {
        return new DataSource({
          
            store: new ArrayStore({
                data: itemsArray.map((item) => item[key]),
                key: `${key}_id`,
                // key: `customerid`,
            }),
        });
    }

    onValueChanged({ value }: DxRadioGroupTypes.ValueChangedEvent): void {
        const filtersMap: Record<string, boolean[]> = {
            'All': [true, false, false, false],
            'Active Customers': [false, true, false, false],
            'Inactive Customers': [false, false, true, false],
            'Complete Site': [false, false, false, true], 
        };
        const filters = filtersMap[value] || [true, false, false, false];
        const [all, active, inactive, complete] = filters;
        this.getCustomersData(all, active, inactive, complete);
    }

    onEditSiteButtonClickGrid(e: any): void {
        const siteId = e.row?.data?.id;
        if (siteId) {
          const siteIdString = String(siteId);
       this.router.navigate(['/app/main/editSite'], { queryParams: { siteIdString} });
      } else {
        console.error('No siteId available in the clicked row.');
      }
}

onEditSiteButtonClick(e?: any): void {
    debugger;
    this.currentCustomer 
    // Check if the event and row exist
    this.siteId = e?.row?.data?.id;
    this.customerid  = this.currentCustomer.customer_id.toString();

   this.customerName = this.currentCustomer.company;

    if (this.siteId) {
debugger;
      // Edit existing site with the given siteId
      this.router.navigate(['/app/main/editSite'], { queryParams: { siteId:this.siteId,IsEditSite:true } });
    } else {
      // Open the page for creating a new site without any parameters
    //   this.router.navigate(['/app/main/editSite']);
    this.router.navigate(['/app/main/editSite'], {

        queryParams: { customerId: this.customerid,customerName: this.customerName,IsEditSite:false}
        // queryParams: { customerId: this.customerid,   customerName: this.customerName  }
      });
    }
  }
onGoButtonClick(): void {
    if (this.txtSearchBoxCompany.value || this.txtSearchBoxSite.value || this.txtSearchBoxCalloff.value) {
        const SearchBoxCompany = this.txtSearchBoxCompany.value;
        const searchBoxSite = this.txtSearchBoxSite.value;
        const searchBoxCalloff = this.txtSearchBoxCalloff.value;
        this.searchCustomers(SearchBoxCompany, searchBoxSite,searchBoxCalloff);
  } else {
      this.notify.warn('Search box(s) is empty. Please enter a value.');
  }
}
    searchCustomers(companyName: string, siteName: string, calloff: string): void {
        // debugger;
        this.isLoading = true;
        this._customerService
            .SearchCustomersGen(companyName, siteName, calloff)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                 console.log('Search results:', response.body.result.items);
                    this.dataSource = this.createDataSource(response.body.result.items, 'customer');
                },
                error: (err) => {
                    console.error('Error searching customers:', err);
                    this.notify.error('Failed to search customers.');
                },
                complete: () => {
                    this.isLoading = false;
                },
            });
    }
     ShowCustomer(){
        this.loadCustemerVisible = true;  

     }
     getBulletColor(value: number): string {
        if (value === 100) {
          return '#64c864';
        } else if (value < 25) {
          return '#ffffc8';
        }
        return '#c8c8ff'; // Default color
      }

      ImagepopupVisible = false;
      popupImageUrl: string = '';
    
      openImagePopup(imageUrl: string): void {
        debugger
        this.popupImageUrl = imageUrl;
        this.ImagepopupVisible = true;
      }
     listSelectionChanged(e: any): void {
        if (e.addedItems && e.addedItems.length > 0) {
            this.currentCustomer = e.addedItems[0];
            debugger;
            this.customerid = this.currentCustomer.customer_id.toString();
            // this.siteId = Number(this.currentCustomer.customer_id);
            // console.log(' this.customerid:',  this.customerid);
            // Fetch the data after selecting the customer
            this.fetchData({
                skip: 0,           // Start from the first page
                take: this.pageSize  // Use the current page size
            }).then(response => {
                console.log("Data fetched successfully:", response);
                // You can assign the fetched data to a data source if needed
                // console.log('Data source:', response.data.body.result.items);
                const itemsArray =response.data.body.result.items
                this.gridDataSource = itemsArray.map((item) => item.site);
                // console.log(this.gridDataSource ,"this.dataSource 500")
               
                // this.totalCount = response.totalCount; // Uncomment if total count is needed
            }).catch(error => {
                console.error("Error fetching data:", error);
            });
    
        } else {
            console.error('No customer selected.');
        }
    }
    // listSelectionChanged(e: any): void {
    //     if (e.addedItems && e.addedItems.length > 0) {
    //         this.currentCustomer = e.addedItems[0];
    //         this.GetSiteDetailsByCustomerIdAsync(this.currentCustomer.customer_id.toString());
    //     } else {
    //         console.error('No customer selected.');
    //     }
    // }
        fetchData(loadOptions: any): Promise<any> {
        const pageIndex = Math.floor(loadOptions.skip / this.pageSize) + 1;
        const pageSize = loadOptions.take;
        return this._customerService
          .GetSiteDetailsByCustomerIdPaged(this.customerid, pageIndex.toString(), pageSize.toString())
          .pipe(
            map((response) => ({
              data: response,
            //   totalCount: response.totalCount,
            })),
          )
          .toPromise();
          
      }
    GetSiteDetailsByCustomerIdAsync(customerId: string): void {
        this.isLoading = true;
        this._customerService
            .GetSiteDetailsByCustomerIdAsync(customerId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
                next: (response) => {
                    console.log('Site datartrte:', response);
                    const itemsArray = response.body.result;
                    console.log('Site data:dsfsdfsdf', itemsArray);
                    this.gridDataSource = itemsArray.map((item) => item.site);
                    console.log('Site data:', this.gridDataSource );
                },
                error: (err) => {
                    console.error('Error fetching site data:', err);
                    this.notify.error('Failed to load site data.');
                },
                complete: () => {
                    this.isLoading = false;
                },
            });
    }
    // getSiteData(customerId: string): void {
    //     debugger;
    //     this.isLoading = true;
    //     this._customerService
    //         .GetSiteData(customerId)
    //         .pipe(takeUntil(this.destroy$))
    //         .subscribe({
    //             next: (response) => {
    //                 this.gridDataSource = this.createDataSourceCu(response.body.result.items, 'site');
    //                 console.log('Site data:', response.body.result.items);
    //             },
    //             error: (err) => {
    //                 console.error('Error fetching site data:', err);
    //                 this.notify.error('Failed to load site data.');
    //             },
    //             complete: () => {
    //                 this.isLoading = false;
    //             },
    //         });
    // }

    openAddHouseModal(): void {
        if (this.addHouseModal) {
            this.addHouseModal.show();
        } else {
            console.error('Add House Modal component not found.');
        }
    }

    openAddHouseUnderModal(): void {
        if (this.addHouseUnderCustomerModal) {
            this.addHouseUnderCustomerModal.show();
        } else {
            console.error('Add House Under Customer Modal component not found.');
        }
    }

    showCustomersInfo(): void {
        this.popupVisible = true;
    }
}
