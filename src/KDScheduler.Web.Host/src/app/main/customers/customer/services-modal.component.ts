import { Component, Injector, Input, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { take } from 'rxjs';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { DefaultCustomerService } from './services/default-service.service';
import { GetPlot_serviceForViewDto, PagedResultDtoOfGetPlot_serviceForViewDto, Plot_serviceDto } from '@shared/service-proxies/service-proxies';
import { error } from 'console';


@Component({
    selector: 'servicesModal',
    templateUrl: './services-modal.component.html',
   providers: [DefaultCustomerService],
})
export class ServicesModalComponent extends AppComponentBase implements OnInit {
    @ViewChild('servicesModal', { static: true }) modal: ModalDirective;
    @Input() isUnderSite: boolean;
    @Input() siteId: string;
    PagedResultDtoOfGetPlot_serviceForViewDto: PagedResultDtoOfGetPlot_serviceForViewDto;
      GetPlot_serviceForViewDto: GetPlot_serviceForViewDto[] = []
      new_GetPlot_serviceForViewDto: Plot_serviceDto[] = []

      Plot_serviceDto: Plot_serviceDto = new Plot_serviceDto;
    saving = false;
    resettingPermissions = false;
    customerId: number;

    constructor(injector: Injector, private _DefaultCustomerService: DefaultCustomerService,) {
        super(injector);
    }
  ngOnInit(): void {

  }
  GetAllServices() {
    debugger;
    
    // Choose the appropriate API based on isUnderSite flag
    const serviceCall = this.isUnderSite
      ? this._DefaultCustomerService.getAllForSite(Number(this.siteId))
      : this._DefaultCustomerService.getAll(this.customerId);
  
    serviceCall.pipe(take(1)).subscribe({
      next: (result) => {
        this.PagedResultDtoOfGetPlot_serviceForViewDto = result;
        console.log(result);
        this.GetPlot_serviceForViewDto = result.items;
  
        // Check if there are any items to assign
        if (result.totalCount > 0 && this.GetPlot_serviceForViewDto.length > 0) {
          this.Plot_serviceDto = this.GetPlot_serviceForViewDto[0].plot_service;
        }
      },
      error: (err) => {
        console.error('Error fetching services:', err);
      },
    });
  }
  
// GetAllServices() {   
//   debugger
// //  if(this.isUnderSite==false){
//     this._DefaultCustomerService
//       .getAll(this.customerId)
//       .pipe(take(1))
//       .subscribe({
//         next: (result) => {
//           this.PagedResultDtoOfGetPlot_serviceForViewDto = result;
//           console.log(result);
//           this.GetPlot_serviceForViewDto = result.items;

//           if (result.totalCount > 0) {
//             this.Plot_serviceDto = this.GetPlot_serviceForViewDto[0].plot_service           
//             }
//         },
//         error: (err) => {
//           console.error('Error fetching services:', err);
//         },
// // }); }else{
// //   this._DefaultCustomerService
// //   .getAllForSite(Number(this.siteId))
// //   .pipe(take(1))
// //   .subscribe({
// //     next: (result) => {
// //       this.PagedResultDtoOfGetPlot_serviceForViewDto = result;
// //       console.log(result);
// //       this.GetPlot_serviceForViewDto = result.items;

// //       if (result.totalCount > 0) {
// //         this.Plot_serviceDto = this.GetPlot_serviceForViewDto[0].plot_service           
// //         }
// //     },
// //     error: (err) => {
// //       console.error('Error fetching services:', err);
// //     },
// // });
//  }
//   }

  show(customerId?: number): void {
    debugger
   var t = this.isUnderSite;
    if (customerId != undefined) {
      this.customerId = customerId
      this.GetAllServices()
    }
    this.modal.show();

  }

   async save() {
        for (const row of this.new_GetPlot_serviceForViewDto) {
            row.inisitals='test'
            const response: any = await this._DefaultCustomerService.CreateOrEdit(row).toPromise();
            if (response && response.success) {
              this.notify.info(this.l('SavedSuccessfully'));
  this.close()
  
            } else {
              console.error("An error occurred while saving services:", response.message || "Unknown error");
  
            }
        }
    }

    onEdit(record:Plot_serviceDto): void {
       let existingItem = this.new_GetPlot_serviceForViewDto.find(item => item.id === record.id);
       if (existingItem === undefined) {
        this.new_GetPlot_serviceForViewDto.push(record)
            
      }  else{
       
        existingItem.unit_cost=record.unit_cost;
      }
     
    }


    close(): void {
        this.GetPlot_serviceForViewDto=[];
        this.new_GetPlot_serviceForViewDto=[];
        this.modal.hide();
    }
}
