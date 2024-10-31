import { Component, Injector, OnDestroy, OnInit } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Subject, takeUntil } from 'rxjs';
import { CustomerAppServiceProxy ,PriorityEntity} from './mainPage.service';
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

      
    GetCustomersData() {
        this._CustomerAppServiceProxy
          .GetAllCustomers()
          .pipe()
          .subscribe({
            next: (response) => {
                console.log(response.body.result.items,"response.body.result.items");
              const itemsArray = response.body.result.items;
              this.GetCustomersDataSource = itemsArray.map((item) => item.customer);
              console.log(this.GetCustomersDataSource,"GetCustomersDataSource");
            },
          });
      }
}


