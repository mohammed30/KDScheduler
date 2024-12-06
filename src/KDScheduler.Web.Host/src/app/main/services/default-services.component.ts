import { Component, ElementRef, Injector, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import { DefaultServicesAppService } from './default-services.service';
import { CreateOrEditMaint_serviceDto, GetMaint_serviceForViewDto, Maint_serviceDto, PagedResultDtoOfGetMaint_serviceForViewDto } from './models/default_serviceModel';
import { take } from 'rxjs';
import { DxDataGridTypes } from 'devextreme-angular/ui/data-grid';


@Component({
  templateUrl: './default-services.component.html',
  styleUrls: ['./default-services.component.css'],
  providers: [DefaultServicesAppService],
  animations: [appModuleAnimation()],
})
export class DefaultServicesPageComponent extends AppComponentBase implements OnInit, OnDestroy {
  @ViewChild('tableContainer') tableContainer!: ElementRef;

  pagedResultDtoOfGetMaint_serviceForViewDto: PagedResultDtoOfGetMaint_serviceForViewDto;
  maint_serviceForViewDto: GetMaint_serviceForViewDto[] = [];
  new_maint_serviceForViewDto: GetMaint_serviceForViewDto[] = [];
  update_maint_serviceForViewDto: GetMaint_serviceForViewDto[] = [];
  Copy_maint_serviceForViewDto: GetMaint_serviceForViewDto[] = [];

  maint_service: GetMaint_serviceForViewDto = new GetMaint_serviceForViewDto;
  constructor(injector: Injector, private _DefaultServicesAppService: DefaultServicesAppService
  ) {
    super(injector);


  }
  ngOnInit(): void {
    this.GetAllServices();

  }

  async save(): Promise<void> {
    try {
      for (const row of this.update_maint_serviceForViewDto) {
        const item = new CreateOrEditMaint_serviceDto();

        if (row['id'] !== null) {
          item.id = row['id'];
        }
        if (row['service_name'] !== '') {
          item.service_name = row['service_name'];
        }

        item.exclude_no = row['exclude_no'];
        item.include = row['include'];
        item.permetre = row['permetre'];
        item.unit_cost = row['unit_cost'];
        item.unit_sell = row['unit_sell'];
        item.deleted = row['deleted'];
        item.priority = row['priority'];
        console.log('Saving...', item);
        const index = this.update_maint_serviceForViewDto.findIndex(
          x => x['priority'] === item['priority'] // Replace 'id' and 'specificId' with your criteria
        );
        console.log('index...', index);
        if (index !== -1) {
          this.update_maint_serviceForViewDto.splice(index, 1); // Remove the item at the found index
        }
        // Await the API call to complete
        const response: any = await this._DefaultServicesAppService.CreateOrEditService(item).toPromise();
        if (response && response.success) {
          this.new_maint_serviceForViewDto.splice(0, this.new_maint_serviceForViewDto.length);
    
        this.GetAllServices();
        } else {
          console.error("An error occurred while saving services:", response.message || "Unknown error");

        }
      }
    } catch (error) {
      console.error('An error occurred while saving services:', error);
    }
  }


  close(): void {
    this.new_maint_serviceForViewDto.splice(0, this.new_maint_serviceForViewDto.length);
    this.GetAllServices()
  }

  addNewRow(): void {
    const newRow = this.maint_service;
    newRow.maint_service = new Maint_serviceDto;

    newRow.maint_service.service_name = '',
      newRow.maint_service.include = false,
      newRow.maint_service.permetre = false,
      newRow.maint_service.unit_cost = 0,
      newRow.maint_service.unit_sell = 0,
      newRow.maint_service.exclude_no = false


    this.maint_serviceForViewDto.push(newRow);
    setTimeout(() => {
      if (this.tableContainer) {
        const container = this.tableContainer.nativeElement;
        container.scrollTop = container.height;

      }
    }, 0);
  }


  GetAllServices() {

    this._DefaultServicesAppService
      .getAllServices(undefined, undefined, undefined, undefined, undefined, undefined,
        undefined, 0, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, 1100)
      .pipe(take(1))
      .subscribe({
        next: (result) => {
          this.pagedResultDtoOfGetMaint_serviceForViewDto = result;
          console.log(result);
          this.maint_serviceForViewDto = result.items;
          this.Copy_maint_serviceForViewDto = JSON.parse(JSON.stringify(result.items));
          console.log(this.maint_serviceForViewDto);
        },
        error: (err) => {
          console.error('Error fetching services:', err);
        },
      });
  }
  onReorder = (e: DxDataGridTypes.RowDraggingReorderEvent) => {
    const visibleRows = e.component.getVisibleRows();
    const toIndex = this.maint_serviceForViewDto.findIndex((item) => item.maint_service.priority === visibleRows[e.toIndex].data.maint_service.priority);
    const fromIndex = this.maint_serviceForViewDto.findIndex((item) => item.maint_service.priority === e.itemData.maint_service.priority);

    this.maint_serviceForViewDto.splice(fromIndex, 1);
    this.maint_serviceForViewDto.splice(toIndex, 0, e.itemData);
    this.maint_serviceForViewDto.forEach((item, index) => {
      if (index === 0) {
        item.maint_service.priority = this.maint_serviceForViewDto[index + 1].maint_service.priority - 1; // Adjust the first item's priority
      } else if (index > 0 && index < this.maint_serviceForViewDto.length - 1) {
        item.maint_service.priority = this.maint_serviceForViewDto[index - 1].maint_service.priority + 1; // Middle elements maintain order
      } else if (index === this.maint_serviceForViewDto.length - 1) {
        this.maint_serviceForViewDto[index].maint_service.priority++;  // Update for bottom
       // this.maint_serviceForViewDto.maint_service.priority ; 
  }})
  };

  onEdit(field: string, row: any, newValue: any): void {
    console.log('row:', row);
    let id = row.maint_service?.id;
    let existingItem = this.update_maint_serviceForViewDto.find(item => item['id'] === row.maint_service?.id);
    console.log('id:', id);
    if (existingItem === undefined) {
      if (row['priority'] === undefined)
        row.maint_service.priority = this.pagedResultDtoOfGetMaint_serviceForViewDto.totalCount + 1
      if (newValue === '' && field==='service_name') {
        let item1 = this.Copy_maint_serviceForViewDto.find(item => item.maint_service?.id === id);
      
        row.maint_service.service_name = item1.maint_service.service_name
        row.maint_service.deleted = true
        console.log('item:', row.maint_service);
      }
      this.update_maint_serviceForViewDto.push({ ...row.maint_service });
    } else {
      if (newValue === '') {
        existingItem['deleted'] = true
      } else {
        //existingItem['deleted'] = false
        existingItem[field] = newValue;
      }

    }

    console.log('Changed items:', this.update_maint_serviceForViewDto);
  }
  onRowUpdated(event: any) {
    console.log('Updated row data:', event.data);
    let data =event.data
    let id = data.maint_service?.id;
    let existingItem = this.update_maint_serviceForViewDto.find(item => item['id'] === data.maint_service?.id);
    console.log('id:', id);
    console.log('existingItem:', existingItem);
    if (existingItem === undefined) {
      if (data['priority'] === undefined)
        data.maint_service.priority = this.pagedResultDtoOfGetMaint_serviceForViewDto.totalCount + 1
      if (data['service_name'] === '') {
        let item1 = this.Copy_maint_serviceForViewDto.find(item => item.maint_service?.id === id);
      
        data.maint_service.service_name = item1.maint_service.service_name
        data.maint_service.deleted = true
        console.log('item:', data.maint_service);
      }
      this.update_maint_serviceForViewDto.push({ ...data.maint_service });
    } else {
      if (data['service_name'] === '') {
        existingItem['deleted'] = true
      } else {
        //existingItem['deleted'] = false
        existingItem = data;
      }

    }
  }
}