import { Component, Injector, Input, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';

import { ModalDirective } from 'ngx-bootstrap/modal';
import { HouseAppService } from './services/house.service';
import { GetHouseForViewDto, HouseDto, PagedResultDtoOfGetHouseForViewDto } from './models/houseModel';
import { take } from 'rxjs';
import { HouseServicesAppService } from './services/house-service.service';
import { CreateOrEditHouse_serviceDto, GetHouse_serviceForViewDto, House_serviceDto, PagedResultDtoOfGetHouse_serviceForViewDto } from './models/houseServiceModel';
import { GetMaint_serviceForViewDto, Maint_serviceDto, Maint_serviceServiceProxy, PagedResultDtoOfGetMaint_serviceForViewDto } from '@shared/service-proxies/service-proxies';


@Component({
  selector: 'houseModal',
  templateUrl: './house-modal.component.html',
  styleUrls: ['./house-modal.component.css'],
  providers: [ HouseAppService,HouseServicesAppService],
})
export class HouseModalComponent extends AppComponentBase implements OnInit {
  @ViewChild('houseModal', { static: true }) modal: ModalDirective;
  isPopupOpen = false;
   @Input() isUnderSite: boolean;
   @Input() siteId: number;
  house_name: string = '';
  isHouseAdded = false;
  
  saving = false;
  PagedResultDtoOfGetHouseForViewDto: PagedResultDtoOfGetHouseForViewDto;
  GetHouseForViewDto: GetHouseForViewDto[] = []
  HouseDto: HouseDto = new HouseDto;
  
  customerId: number;
  update_GetHouse_serviceForViewDto: GetHouse_serviceForViewDto[] = [];

  Copy_GetHouse_serviceForViewDto: GetHouse_serviceForViewDto[] = [];
  Default_GetHouse_serviceForViewDto: GetHouse_serviceForViewDto[] = [];
  AllDefault_GetHouse_serviceForViewDto: GetHouse_serviceForViewDto[] = [];

  PagedResultDtoOfGetHouse_serviceForViewDto: PagedResultDtoOfGetHouse_serviceForViewDto;
  GetHouse_serviceForViewDto: GetHouse_serviceForViewDto[] = []
  House_serviceDto: House_serviceDto = new House_serviceDto;
  newHouse_serviceForViewDto: GetHouse_serviceForViewDto = new GetHouse_serviceForViewDto;

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  service_nameFilter = '';
  maxpriorityFilter: number;
  maxpriorityFilterEmpty: number;
  minpriorityFilter: number;
  minpriorityFilterEmpty: number;
  includeFilter = -1;
  deletedFilter = -1;
  permetreFilter = -1;
  maxunit_costFilter: number;
  maxunit_costFilterEmpty: number;
  minunit_costFilter: number;
  minunit_costFilterEmpty: number;
  maxunit_sellFilter: number;
  maxunit_sellFilterEmpty: number;
  minunit_sellFilter: number;
  minunit_sellFilterEmpty: number;
  exclude_noFilter = -1;

  selectedHouseKey:GetHouseForViewDto;

  PagedResultDtoOfGetMaint_serviceForViewDto: PagedResultDtoOfGetMaint_serviceForViewDto;
  GetMaint_serviceForViewDto: GetMaint_serviceForViewDto[] = []
  Maint_serviceDto: Maint_serviceDto;
  constructor(injector: Injector, private _HouseAppService: HouseAppService, private _HouseServicesAppService: HouseServicesAppService,
    private _maint_serviceServiceProxy: Maint_serviceServiceProxy) {
    super(injector);
  }
  ngOnInit(): void {
    debugger
    var  t =this.isUnderSite;
    var k = this.siteId;
  }

  show(customerId?: number): void {
    console.log('Customer ID house:', customerId);
    if (customerId != undefined) {
      this.customerId = customerId
      this.GetAllHouses()
    }
    this.modal.show();

  }
  GetAllHouses() {
    debugger  
    if (this.customerId === 0) {
    this._HouseAppService
      .getAll(undefined, undefined, undefined, undefined, undefined, undefined,this.siteId
         ,this.siteId, 0, undefined, undefined, 1100)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.PagedResultDtoOfGetHouseForViewDto = result;
         // console.log(result);
          this.GetHouseForViewDto = result.items;

          if (result.totalCount > 0) {
            this.HouseDto = this.GetHouseForViewDto[0].house
            this.selectedHouseKey = this.GetHouseForViewDto[0];
            if(this.isHouseAdded){
            this.HouseDto = this.GetHouseForViewDto[result.totalCount-1].house
            this.selectedHouseKey= this.GetHouseForViewDto[result.totalCount-1]
this.isHouseAdded=false;
            }
            this.GetAllHouseServices(this.HouseDto)
            this.GetAllDefaultServices();
          }else{
            this.GetHouse_serviceForViewDto=[]
          }

        },
        error: (err) => {
          console.error('Error fetching services:', err);
        },
      });
  }else{
    this._HouseAppService
    .getAll(undefined, undefined, undefined, undefined, this.customerId, this.customerId,
      undefined, undefined, 0, undefined, undefined, 1100)
    .pipe(take(1))
    .subscribe({
      next: (result) => {
        this.PagedResultDtoOfGetHouseForViewDto = result;
       // console.log(result);
        this.GetHouseForViewDto = result.items;

        if (result.totalCount > 0) {
          this.HouseDto = this.GetHouseForViewDto[0].house
          this.selectedHouseKey = this.GetHouseForViewDto[0];
          if(this.isHouseAdded){
          this.HouseDto = this.GetHouseForViewDto[result.totalCount-1].house
          this.selectedHouseKey= this.GetHouseForViewDto[result.totalCount-1]
this.isHouseAdded=false;
          }
          this.GetAllHouseServices(this.HouseDto)
          this.GetAllDefaultServices();
        }else{
          this.GetHouse_serviceForViewDto=[]
        }

      },
      error: (err) => {
        console.error('Error fetching services:', err);
      },
    });
}
  
}

  GetAllHouseServices(data: HouseDto) {
    this.GetHouse_serviceForViewDto = []
    this._HouseServicesAppService
      .getAllServices(undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, data.id, data.id, undefined,
        undefined, undefined, undefined, undefined, 0,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined, undefined, 1100)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.PagedResultDtoOfGetHouse_serviceForViewDto = result;
         
          this.GetHouse_serviceForViewDto = result.items;
          this.Copy_GetHouse_serviceForViewDto = JSON.parse(JSON.stringify(result.items));

          if (result.totalCount > 0) {
            this.House_serviceDto = this.GetHouse_serviceForViewDto[0].house_service
          }

        },
        error: (err) => {
          console.error('Error fetching services:', err);
        },
      });
  }
  GetAllDefaultServices() {
    this.Default_GetHouse_serviceForViewDto = []
    this.AllDefault_GetHouse_serviceForViewDto=[]
    this._maint_serviceServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.service_nameFilter,
        this.maxpriorityFilter == null ? this.maxpriorityFilterEmpty : this.maxpriorityFilter,
        this.minpriorityFilter == null ? this.minpriorityFilterEmpty : this.minpriorityFilter,
        this.includeFilter,
        this.deletedFilter,
        this.permetreFilter,
        this.maxunit_costFilter == null ? this.maxunit_costFilterEmpty : this.maxunit_costFilter,
        this.minunit_costFilter == null ? this.minunit_costFilterEmpty : this.minunit_costFilter,
        this.maxunit_sellFilter == null ? this.maxunit_sellFilterEmpty : this.maxunit_sellFilter,
        this.minunit_sellFilter == null ? this.minunit_sellFilterEmpty : this.minunit_sellFilter,
        this.exclude_noFilter,
        undefined, undefined,
        1000,
      )
      .subscribe((result) => {
        this.PagedResultDtoOfGetMaint_serviceForViewDto = result
        this.GetMaint_serviceForViewDto = result.items
        for (let index = 0; index < this.GetMaint_serviceForViewDto.length; index++) {
          const row = this.GetMaint_serviceForViewDto[index];
         
            let item = new GetHouse_serviceForViewDto();
            item.house_service = new House_serviceDto;
            item.house_service.houseID = this.HouseDto.id,
              item.house_service.deleted = false,
              item.house_service.serviceID = 0,
              item.house_service.priority = JSON.parse(JSON.stringify(index)),
              item.house_service.time = 0,
              item.house_service.permetre = row.maint_service.permetre,
              item.house_service.price = row.maint_service.unit_cost,
              item.house_service.unit_cost = row.maint_service.unit_cost,
              item.house_service.unit_sell = row.maint_service.unit_sell,
              item.house_service.qty = 1,
              item.house_service.service_name = row.maint_service.service_name,
              item.house_service.sell = row.maint_service.unit_sell;
              if (row.maint_service.include) {
            this.Default_GetHouse_serviceForViewDto.push(item)
          }
          this.AllDefault_GetHouse_serviceForViewDto.push(JSON.parse(JSON.stringify(item)))
          
        }
      });

  }
  async save(): Promise<void> {
    debugger
    try {
      for (const row of this.update_GetHouse_serviceForViewDto) {
        const item = new CreateOrEditHouse_serviceDto();
        if (row['service_name'] != '') {
          if (row['id'] !== null) {
            item.id = row['id'];
          }
          item.service_name = row['service_name'];
          item.qty = row['qty'];
          item.serviceID = row['serviceID'];
          item.sell = row['sell'];
          item.houseID = row['houseID'];
          item.price = row['price'];
          item.permetre = row['permetre'];
          item.unit_cost = row['unit_cost'];
          item.unit_sell = row['unit_sell'];
          item.deleted = row['deleted'];
          item.priority = row['priority'];
          item.time = row['time'];
//console.log(row)

          // Await the API call to complete
          const response: any = await this._HouseServicesAppService.CreateOrEditHouseService(item).toPromise();
          if (response && response.success) {


          } else {
            console.error("An error occurred while saving services:", response.message || "Unknown error");

          }
        }
      }
    } catch (error) {
      console.error('An error occurred while saving services:', error);
    }
    this.update_GetHouse_serviceForViewDto = []
    this.modal.hide();
  }
  onItemSelected(event: any, row: any): void {
    row.house_service.service_name = event.itemData.house_service.service_name;
  }
  onHouseSelected(event: any): void {
  //  console.log(this.selectedHouseKey)
    if(event.addedItems[0] !== undefined){
         this.selectedHouseKey = event.addedItems[0];
    this.HouseDto = event.addedItems[0];
    this.HouseDto.id = event.addedItems[0].house.id
    this.HouseDto.customerid=event.addedItems[0].house.customerid
    this.HouseDto.house_name = event.addedItems[0].house.house_name
    this.GetAllHouseServices(this.HouseDto)
    this.GetAllDefaultServices();
    }
  }

  close(): void {
    this.GetHouseForViewDto.splice(0, this.GetHouseForViewDto.length);
this.GetHouse_serviceForViewDto.splice(0, this.GetHouse_serviceForViewDto.length);

    this.HouseDto=new HouseDto;
    this.House_serviceDto= new House_serviceDto
    this.update_GetHouse_serviceForViewDto = []    
    this.modal.hide();

  }
  async deleteHouse() {
    this.update_GetHouse_serviceForViewDto = []
    let house = this.selectedHouseKey.house
    house.deleted=true
    const response: any = await this._HouseAppService.CreateOrEditHouse(house).toPromise();
    if (response && response.success) {
     // this.isHouseAdded=true;
     // console.log('House name deleted:', house.house_name);
       this.HouseDto.house_name=''
      this.GetAllHouses();
     
    } else {
      console.error("An error occurred while saving house:", response.message || "Unknown error");

    }
  }
  addHouse(): void {
   
    this.isPopupOpen = true;
   
  }
  openPopup() {
    this.isPopupOpen = true;
  }

  async saveHouseName() {
   // console.log('House name saved:', this.house_name);
   
    let house = new HouseDto;
    if(this.isUnderSite==true ){
      house.house_name= this.house_name;
    house.customerid= 0;
    house.siteid=this.siteId;
    house.deleted=false;}
    else{
      house.house_name= this.house_name;
      house.customerid= this.customerId;
      house.siteid=0;
      house.deleted=false
    }
    const response: any = await this._HouseAppService.CreateOrEditHouse(house).toPromise();
    if (response && response.success) {
      this.isPopupOpen = false;
      this.isHouseAdded=true;
      this.GetAllHouses();
      this.selectedHouseKey = this.GetHouseForViewDto[this.GetHouseForViewDto.length];
    } else {
      console.error("An error occurred while saving house:", response.message || "Unknown error");

    }
   
  }

  cancel() {
   // console.log('Popup cancelled');
   this.house_name='';
    this.isPopupOpen = false;
  }
  onDefaultService(): void {
    
    if (this.Copy_GetHouse_serviceForViewDto.length === 0) {
      this.GetHouse_serviceForViewDto = JSON.parse(JSON.stringify(this.Default_GetHouse_serviceForViewDto))   
      for (const row of this.Default_GetHouse_serviceForViewDto) {
        let updatedData: any = row;
          this.update_GetHouse_serviceForViewDto.push({ ...updatedData.house_service });
      }
    } else {
      this.GetHouse_serviceForViewDto = this.GetHouse_serviceForViewDto.filter(
        row => row.house_service.service_name !== ''
      );
      for (const row of this.Default_GetHouse_serviceForViewDto) {

        const exists = this.GetHouse_serviceForViewDto.some(
          item => item.house_service.service_name === row.house_service.service_name // Replace `id` with the unique property you use to identify rows
        );

        if (!exists) {
          const lastElement = this.GetHouse_serviceForViewDto.slice(-1)[0];
          row.house_service.priority = lastElement.house_service.priority + 1,
            this.GetHouse_serviceForViewDto.push(JSON.parse(JSON.stringify(row)));
          let updatedData: any = row;
          this.update_GetHouse_serviceForViewDto.push({ ...updatedData.house_service });
        }
      }
    }
  }
 async onValueChange(newValue: string) {
  //  console.log('New value:', newValue);
    if(newValue !== undefined && newValue !==''){
    this.HouseDto.house_name= newValue.trim();
    const response: any = await this._HouseAppService.CreateOrEditHouse( this.HouseDto).toPromise();
    if (response && response.success) {
     this.GetAllHouses()
    } else {
      console.error("An error occurred while saving house:", response.message || "Unknown error");
    }
    }
  }
  onEdit(field: string, row: any, newValue: any): void {
   // console.log('row:', row, 'field', field, 'value', newValue);
    let id = row.house_service?.id;
    if (newValue !== '') {
      if(field==='service_name'){
        let item= this.AllDefault_GetHouse_serviceForViewDto.find(item => item.house_service.service_name === row.house_service?.service_name);
         row.house_service.unit_cost=item.house_service.unit_cost;
      row.house_service.qty=item.house_service.qty;
      row.house_service.sell=item.house_service.sell;
      row.house_service.price=item.house_service.price;
      row.house_service.permetre=item.house_service.permetre;
      row.house_service.unit_sell=item.house_service.unit_sell;

      }
      let existingItem;
      if (id !== undefined) {
        existingItem = this.update_GetHouse_serviceForViewDto.find(item => item['id'] === row.house_service?.id);

      }
      if (existingItem === undefined) {
        existingItem = this.update_GetHouse_serviceForViewDto.find(item => item['priority'] === row.house_service?.priority);
      }    

      if (existingItem === undefined) {

        this.update_GetHouse_serviceForViewDto.push({ ...row.house_service });
      } else {
        existingItem[field] = newValue;       
      }
    }
   // console.log('Changed items:', this.update_GetHouse_serviceForViewDto);
  }

  addNewRow(): void {
    const newRow = this.newHouse_serviceForViewDto;
    const lastElement = this.GetHouse_serviceForViewDto.slice(-1)[0];
let priority=0
if(lastElement!==undefined){
  priority=lastElement.house_service.priority + 1
}else{
  priority=1
}
    newRow.house_service = new House_serviceDto;

    newRow.house_service.service_name = '',
      newRow.house_service.deleted = false,
      newRow.house_service.permetre = false,
      newRow.house_service.unit_cost = 0,
      newRow.house_service.unit_sell = 0,
      newRow.house_service.qty = 0,
      newRow.house_service.priority = priority,
      newRow.house_service.sell = 0,
      newRow.house_service.serviceID = 0,
      newRow.house_service.houseID = this.HouseDto.id,
      newRow.house_service.price = 0;
    newRow.house_service.time = 0;
    let newData = JSON.parse(JSON.stringify(newRow));
  
    this.GetHouse_serviceForViewDto.push(newData);

  }

  delete(house_service: any) {
    
    let existingItem;
    if (house_service.house_service.id !== undefined) {
      existingItem = this.update_GetHouse_serviceForViewDto.find(item => item['id'] === house_service.house_service.id);
      if (existingItem === undefined) {
        house_service.house_service.deleted = true
        if (house_service?.house_service) {
          this.update_GetHouse_serviceForViewDto.push({ ...house_service.house_service });
        }
        existingItem = house_service.house_service
        console.log('new', this.update_GetHouse_serviceForViewDto)
      } else {
        existingItem['deleted'] = true;
      }
      console.log('deleting', house_service)
    }
    if (existingItem === undefined) {
      existingItem = this.update_GetHouse_serviceForViewDto.find(item => item['priority'] === house_service.house_service.priority);
      if (existingItem !== undefined) {

        const index = this.update_GetHouse_serviceForViewDto.findIndex(item => item['priority'] === house_service.house_service.priority);
        if (index !== -1) {
    console.log('index', index)

          this.update_GetHouse_serviceForViewDto.splice(index, 1); 
        }       
      }
      console.log('deleting', house_service)
      console.log('house_service.house_service.id', this.GetHouse_serviceForViewDto)
    }

    let index = this.GetHouse_serviceForViewDto.findIndex(item => item.house_service.id === house_service.house_service.id);
    if (house_service.house_service.id === undefined) {
      index = this.GetHouse_serviceForViewDto.findIndex(item => item.house_service.priority === house_service.house_service.priority);
    }   
    console.log('index', index)
    if (index !== -1) {
      
      this.GetHouse_serviceForViewDto.splice(index, 1);      
    }

  }
}
