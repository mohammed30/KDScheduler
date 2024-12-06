import { Component, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import {  CustomerAppServiceProxy } from './customer.service';
import { DxTextBoxComponent} from 'devextreme-angular';
import { CustomerDto,GetCustomerForViewDto, PagedResultDtoOfGetCustomerForViewDto } from './models/customerModel';
import { HouseAppService } from './services/house.service';
import { HouseServicesAppService } from './services/house-service.service';


@Component({
    templateUrl: './customer.component.html',
    styleUrls: ['./customer.component.css'],
    providers: [ CustomerAppServiceProxy,HouseAppService,HouseServicesAppService],
    animations: [appModuleAnimation()],
})
export class CustomerPageComponent extends AppComponentBase implements OnInit, OnDestroy {
  @ViewChild('SearchBoxCompany', { static: false }) txtSearchBoxCompany: DxTextBoxComponent;

  PagedResultDtoOfGetCustomerForViewDto: PagedResultDtoOfGetCustomerForViewDto;
  GetCustomerForViewDto:GetCustomerForViewDto[] =[]
    constructor(injector: Injector,private _CustomerAppServiceProxy: CustomerAppServiceProxy
    ) {
        super(injector);
 
    }
    ngOnInit(): void {
        this.GetCustomersData() ;
        
    }
    
    GetCustomersData(AllFilter:boolean = true,ActiveCustomersFilter:boolean = false,InactiveCustomersFilter:boolean = false,CompleteSiteFilter:boolean = false) {
        this._CustomerAppServiceProxy
          .GetAllCustomers(AllFilter,ActiveCustomersFilter,InactiveCustomersFilter,CompleteSiteFilter)
          .pipe()          
            .subscribe({
              next: (result) => {
                  this.PagedResultDtoOfGetCustomerForViewDto = result;
                  console.log(result);
                  this.GetCustomerForViewDto = result.items
                  
              },
              error: (err) => {
                  console.error('Error fetching services:', err);
              } ,
      });
      }
      async delete(customer: CustomerDto) {
        customer.deleted = true;
        customer.status = 0;
        customer.id = customer.customer_id;
      
        try {
          const response: any = await this._CustomerAppServiceProxy
            .CreateOrEditCustomer(customer)
            .toPromise(); 
      
          if (response && response.success) { 
            this.GetCustomersData();
          } else {
            console.error("Failed to delete customer:", response.message || "Unknown error");
            
          }
        } catch (error) {
          console.error("Error during API call:", error);
          // Handle and notify error to the user if needed
        }
      }
      
    
}
