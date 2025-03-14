import { ChangeDetectorRef, Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy, TaskStatus } from '../../editSite.service';
import { catchError, last, map, of, take, tap, throwError } from 'rxjs';
import { forkJoin, Observable } from 'rxjs';
import { calloffUpdateModel, plotUpdateModel,plotModel } from '../../models/calloff-model';
import { StatusClassesSite, StatusClassesWithGradient, StatusClassesWithoutGradient } from '@app/main/schedule/Enums/status-classes';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { Plot_serviceDto, PlotDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { PlotServiceData } from '../../models/PlotServiceData';
import { DxDataGridComponent } from '@node_modules/devextreme-angular';
import { VCalloffService } from '@app/main/schedule/models/vcall-off-service-model';
@Component({
  selector: 'app-add-service-multiPlots',
  templateUrl: './add-service-multiPlots.component.html',
  styleUrls: ['./add-service-multiPlots.component.css'],
})
export class AddServiceMultiPlotsComponent implements OnInit ,OnChanges {
  statuses = TaskStatus.STATUSES;
  @Input() isPopupVisible: boolean;
  @Output() MainGridUpdated: EventEmitter<void> = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<boolean>();
  @Input() plotData: plotModel;
  @Input() copiedRows: any[] = [];
  @ViewChild('dataGrid', { static: false }) dataGrid!: DxDataGridComponent;
  selectedService: any = null;
  newplotNId:any;
  
  isShowAddServiceMultiplePlotPopupVisible: boolean = true; 
  plotReference: string = ''; 
  houseType: string = ''; 
  plotServiceDataSources: any[] = []; 
  isSaving = true;
  selectedhouse: number | null = null;
  plothouseDataSource: any;
  plotmodelData: PlotDto;
pl :  Plot_serviceDto;
  AllServiceDataSources: any;
  dynamicColumns: any[]  = []; 
  callOffServices: any;
  // totalPrice: any;
  private _totalPrice: number = 0;
  get totalPrice(): number {
    return this._totalPrice;
  }

  set totalPrice(value: number) {
    this._totalPrice = value;
  }

  constructor(private _schedulerCommand: schedulerCommandService,private _schedulerQuery: schedulerQueryService,private cdr: ChangeDetectorRef,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,public _schedulerUtilities: SchedulerUtilitiesService
     ) {}
  ngOnChanges(changes: SimpleChanges): void {
   
  }
  ngOnInit(): void {
debugger
// this.GetPlotServiceData('61804','External Frames');

    this.dynamicColumns =this.copiedRows;
    this.dynamicColumns = [
      { dataField: 'plotid', caption: 'plotid', visible: false,alignment: 'center' },
      { dataField: 'plot_Number', caption: 'Plot Number',alignment: 'center' },
      { dataField: 'house_Type', caption: 'House Type' ,alignment: 'center'}
    ];
    console.log(this.copiedRows,'this.copiedRows');
    this.GetMaintServiceDetails();
    this.plotmodelData = new PlotDto();
    this.plotmodelData.id = 0;
    this.plotmodelData.plot_ref = '';
    this.plotmodelData.houseid = 0;
    this.plotmodelData.plot_status = 0;
    this.plotmodelData.customerid = 0;
    this.plotmodelData.deleted = false;
    this.plotmodelData.siteid = 0;
    this.plotmodelData.house_name = '';
    this.plotmodelData.tmp = 0;
    this.GetHouseDetails(this.plotData.siteId);
  if (this.plotData.IsEdit == true) {
    
    this.plotReference = this.plotData.plotref;
    this.selectedhouse =Number(this.plotData.houseType);
    // this.GetHouseDetails(this.plotData.siteId).then(() => {
    //   if (this.plotData.IsEdit) {
    //     this.selectedhouse = Number(this.plotData.houseType);
    //   }
    // });

    this.plotmodelData= this.mapPlotModelToDto(this.plotmodelData); // Map to PlotDto
    // this.GetPlotServicesById(this.plotmodelData.id.toString());
    this.GetPlotServicesById(this.plotData.plotid.toString());
  }
  else{

  }

  }
  private validateForm(): boolean {
    if (!this.plotReference.trim()) {
      return false;
    }
    if (this.selectedhouse === null) {
      return false;
    }
    // Add more validation as needed
    return true;
  }
  onServiceSelectionChanged(event) {
    this.selectedService = event.selectedItem.service_name;
  }

 


//   addService(): void {
//     if (!this.selectedService || this.copiedRows.length === 0) {
//         this._schedulerCommand.ShowMessage(
//             'Please select a service and ensure rows are copied.', 
//             MessagesTypes.warning
//         );
//         return;
//     }

//     const newColumnField = `service_${this.selectedService}`;
//     const columnCaption = this.selectedService;

//     const columnExists = this.dynamicColumns.some(col => col.dataField === newColumnField);

//     if (!columnExists) {
//         this.dynamicColumns.push({
//             dataField: newColumnField,
//             caption: columnCaption,
//             alignment: 'center',
//             allowEditing: true,
//             allowSorting: false, // ⛔ 
//             headerCellTemplate: (container) => {
//                 const headerDiv = document.createElement('div');
//                 headerDiv.style.display = 'flex';
//                 headerDiv.style.alignItems = 'center';
//                 headerDiv.style.justifyContent = 'center';
//                 headerDiv.style.gap = '4px';

//                 const titleSpan = document.createElement('span');
//                 titleSpan.innerText = columnCaption;
//                 titleSpan.style.fontWeight = 'bold';

//                 const deleteButton = document.createElement('button');
//                 deleteButton.innerHTML = '❌';
//                 deleteButton.style.border = 'none';
//                 deleteButton.style.background = 'transparent';
//                 deleteButton.style.cursor = 'pointer';
//                 deleteButton.onclick = () => this.deleteColumn(newColumnField);

//                 headerDiv.appendChild(titleSpan);
//                 headerDiv.appendChild(deleteButton);
//                 container.appendChild(headerDiv);
//             }
//         });

//         console.log('Added Column:', columnCaption);
//     }

//     // 🔥 تنفيذ استدعاء `GetPlotServiceData` لكل صف (Plot)
//     const requests = this.copiedRows.map(row => {
//         return this.GetPlotServiceData(row.plotid, this.selectedService).pipe(
//             take(1),
//             tap(returnedNumber => {
//                 const serviceValue = returnedNumber ?? 26;
//                 row[newColumnField] = serviceValue; // تحديث قيمة الخلية
//             }),
//             catchError(error => {
//                 console.error(`Error retrieving service data for plot ${row.plotid}:`, error);
//                 row[newColumnField] = 26; // القيمة الافتراضية عند الفشل
//                 return of(26);
//             })
//         );
//     });

//     // 🔄 تشغيل جميع الاستدعاءات وتحديث الشبكة بعد اكتمالها
//     forkJoin(requests).subscribe(() => {
//         // 🔥 فرز البيانات حسب `Plot Number` بعد إضافة الخدمة
//         this.copiedRows.sort((a, b) => a['Plot Number'] - b['Plot Number']);

//         this.refreshGrid();
//         this._schedulerCommand.ShowMessage(
//             `Service '${this.selectedService}' added successfully.`,
//             MessagesTypes.success
//         );
//     });
// }

addService(): void {
  if (!this.selectedService || this.copiedRows.length === 0) {
      this._schedulerCommand.ShowMessage(
          'Please select a service and ensure rows are copied.', 
          MessagesTypes.warning
      );
      return;
  }
debugger
  const serviceName = this.selectedService; 
  const newColumnField = `service_${serviceName}`;

  const columnExists = this.dynamicColumns.some(col => col.caption === serviceName);
  if (columnExists) {
    this._schedulerCommand.ShowMessage(
      `Service '${serviceName}' is already added!`,
      MessagesTypes.warning
    );
    return; // Stop execution
  }

  if (!columnExists) {
      this.dynamicColumns.push({
          caption: serviceName, 
          alignment: 'center',
          columns: [
              { dataField: `${newColumnField}_unit_cost`,alignment: 'center', caption: 'Unit Cost', dataType: 'number',format: { type: 'currency', currency: 'GBP', precision: 2 },allowEditing: true },
              { dataField: `${newColumnField}_qty`, alignment: 'center',caption: 'Qty', dataType: 'number',allowEditing: true },
              { dataField: `${newColumnField}_totalPrice`,alignment: 'center', caption: 'Price', dataType: 'number', format: { type: 'currency', currency: 'GBP',precision: 2 },allowEditing: true }
          ],
          headerCellTemplate: (container) => {
              const headerDiv = document.createElement('div');
              headerDiv.style.display = 'flex';
              headerDiv.style.alignItems = 'center';
              headerDiv.style.justifyContent = 'center';
              headerDiv.style.gap = '4px';

              const titleSpan = document.createElement('span');
              titleSpan.innerText = serviceName.trim();
              titleSpan.style.fontWeight = 'bold';

              const deleteButton = document.createElement('button');
              deleteButton.innerHTML = '❌';
              deleteButton.style.border = 'none';
              deleteButton.style.background = 'transparent';
              deleteButton.style.cursor = 'pointer';
              deleteButton.onclick = () => this.deleteColumn(serviceName);

              headerDiv.appendChild(titleSpan);
              headerDiv.appendChild(deleteButton);
              container.appendChild(headerDiv);
          }
      });
      this.cdr.detectChanges(); // **Ensure UI Updates**
      // console.log('Added Service Column Group:', serviceName);
  }

  const requests = this.copiedRows.map(row => {
      return this.GetPlotServiceData(row.plotid, this.selectedService).pipe(
          take(1),
          tap(returnedData => {
            // console.log(returnedData,'returnedData');
              row[`${newColumnField}_unit_cost`] = returnedData.unit_cost ?? 0;
              row[`${newColumnField}_qty`] = returnedData.qty ?? 0;
              row[`${newColumnField}_totalPrice`] = returnedData.totalPrice ?? 0;
          }),
          catchError(error => {
              console.error(`Error retrieving service data for plot ${row.plotid}:`, error);
              row[`${newColumnField}_unit_cost`] = 0;
              row[`${newColumnField}_qty`] = 0;
              row[`${newColumnField}_totalPrice`] = 0;
              return of({});
          })
      );
  });

  // 🔄 تحديث الشبكة بعد اكتمال كل البيانات
  forkJoin(requests).subscribe(() => {
      this.refreshGrid();
      this._schedulerCommand.ShowMessage(
          `Service '${this.selectedService}' added successfully.`,
          MessagesTypes.success
      );
  });
}
// onRowUpdating(e: any): void {
//   debugger
//     const updatedData = e.newData as VCalloffService;
//     const existingData = e.oldData as VCalloffService;

//     const newQty = updatedData.qty ?? existingData.qty;
//     const newUnitCost = updatedData.unitCost ?? existingData.unitCost;

//     if (this.validateRowUpdate(newQty, newUnitCost)) {
//       const newPrice = (newQty || 0) * (newUnitCost || 0);
//       existingData.price = newPrice;

//       // const existingServiceIndex = this.updatedService.findIndex((x) => x.id === existingData.id);
//       // if (existingServiceIndex === -1) {
//       //   this.updatedService.push(existingData);
//       // } else {
//       //   this.updatedService[existingServiceIndex] = existingData;
//       // }

//       this.updateRowData(existingData, updatedData, newPrice);
//     }
//   }

  private validateRowUpdate(newQty: number, newUnitCost: number): boolean {
    if (newUnitCost < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Unit cost cannot be negative.', MessagesTypes.error);
      return false;
    }

    if (newQty < 0) {
      this._schedulerCommand.ShowMessage('Invalid value: Quantity cannot be negative.', MessagesTypes.error);
      return false;
    }

    return true;
  }

  private updateRowData(existingData: VCalloffService, updatedData: VCalloffService, newPrice: number): void {
    const rowIndex = this.callOffServices.findIndex((row) => row.id === existingData.id);
    if (rowIndex !== -1) {
      this.callOffServices[rowIndex] = { ...existingData, ...updatedData, price: newPrice };
    }

    this.callOffServices = [...this.callOffServices];
    this.totalPrice = this.callOffServices.reduce((sum, item) => sum + item.price, 0);
  }

deleteColumn(serviceName: string): void {
  console.log('Deleting service:', serviceName);

  // حذف الأعمدة التابعة للخدمة
  this.dynamicColumns = this.dynamicColumns.filter(col => col.caption !== serviceName);

  // حذف بيانات الخدمة من كل الصفوف
  this.copiedRows.forEach(row => {
      delete row[`service_${serviceName}_unit_cost`];
      delete row[`service_${serviceName}_qty`];
      delete row[`service_${serviceName}_totalPrice`];
  });

  this.refreshGrid();
  this._schedulerCommand.ShowMessage(`Service '${serviceName}' removed successfully.`, MessagesTypes.success);
}
onRowUpdated(e: any): void {
  console.log('✅ Row Updated:', e);

  // Extract row data
  const rowData = e.data;

  // ✅ Get updated values
  const unitCost = rowData[`service_ExternalFrames_unit_cost`] ?? 0;
  const qty = rowData[`service_ExternalFrames_qty`] ?? 0;
debugger
  // ✅ Update price dynamically
  rowData[`service_ExternalFrames_totalPrice`] = (unitCost * qty).toFixed(2);

  console.log(`💰 Final Price Updated: ${rowData[`service_ExternalFrames_totalPrice`]}`);

  // ✅ Refresh grid to apply changes
  this.refreshGrid();
}
onRowUpdating(e: any): void {
  // console.log('📢 Row Updating:', e);
  if (!e.oldData || !e.newData) return;

  // const changedField = Object.keys(e.newData)[0]?.replace(/\s+/g, '_'); 
  const changedField = Object.keys(e.newData)[0]; 

  if (!changedField) return;

  // console.log(`🛠️ Changed Field: ${changedField}`);

  const baseField = changedField.replace('_unit_cost', '').replace('_qty', '');
  const unitCostKey = `${baseField}_unit_cost`;
  const qtyKey = `${baseField}_qty`;
  const totalPriceKey = `${baseField}_totalPrice`;

  const unitCost = e.oldData[unitCostKey] ?? 0;
  const qty = e.newData[qtyKey] !== undefined ? e.newData[qtyKey] : e.oldData[qtyKey] ?? 0;

  // console.log(`✅ unitCostKey: ${unitCostKey}, qtyKey: ${qtyKey}, totalPriceKey: ${totalPriceKey}`);
  // console.log(`🎯 unitCost: ${unitCost}, qty: ${qty}`);
  // debugger;

  e.newData[totalPriceKey] = (unitCost * qty).toFixed(2);

  // console.log(`💰 Updated Price for ${totalPriceKey}: ${e.newData[totalPriceKey]}`);
}


onCellValueChanged(e: any): void {
  console.log('📢 Cell Value Changed:', e);
  debugger;
  // if (!e.data || !e.column) return;

  const cleanField = e.column.dataField.replace(/\s+/g, '');
  const baseField = cleanField.replace('_unit_cost', '').replace('_qty', '');

  const unitCostKey = `${baseField}_unit_cost`;
  const qtyKey = `${baseField}_qty`;
  const totalPriceKey = `${baseField}_totalPrice`;

  console.log(`🛠️ unitCostKey: ${unitCostKey}, qtyKey: ${qtyKey}, totalPriceKey: ${totalPriceKey}`);

  const unitCost = e.data[unitCostKey] ?? 0;
  const qty = e.data[qtyKey] ?? 0;
  e.data[totalPriceKey] = (unitCost * qty).toFixed(2);

  console.log(`💰 Updated Price for ${totalPriceKey}: ${e.data[totalPriceKey]}`);

  this.refreshGrid();
}








refreshGrid() {
    this.copiedRows = [...this.copiedRows];
    this.dynamicColumns = [...this.dynamicColumns];
}


GetPlotServiceData(PloiId: string, service_name: string): Observable<PlotServiceData> {
  return this._EditSiteAppServiceProxy
      .GetPlotServiceData(PloiId, service_name)
      .pipe(
          map(response => {
              // console.log(response, 'response500');
              return {
                unit_cost: response?.unit_cost ?? 0,   
                  qty: response?.qty ?? 0,
                  totalPrice: response?.totalPrice ?? 0
              };
          }),
          catchError(error => {
              console.error('Error fetching service data:', error);
              return of({ unit_cost: 0, qty: 0, totalPrice: 0 }); 
          })
      );
}
  GetHouseDetails(siteid: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this._EditSiteAppServiceProxy.GetHouseDetails(siteid)
        .pipe(take(1))
        .subscribe({
          next: (response) => {
            const itemsArray = response.body.result.items;
            this.plothouseDataSource = itemsArray.map((item) => item.house);
            // console.log('Loaded House Details:', this.plothouseDataSource);
            resolve(); 
          },
          error: (error) => {
            console.error('Error loading house details:', error);
            reject(error); 
          }
        });
    });
  }
  

  getTitle(): string {
    if (this.plotData.IsEdit ==true) {
      return 'Edit Plot'
    }
    else{
      return 'Add Plot'
    }
  }
  onCellPrepared(e: any) {
    if (e.rowType === 'data') {
      if (e.column.dataField.includes('_totalPrice')) {
        e.cellElement.style.backgroundColor = '#f0f0f0'; // 🔥 تمييز `Price` بخلفية رمادية
        e.cellElement.style.fontWeight = 'bold'; // ✅ جعل النص أكثر وضوحًا
      }
      
      if (e.column.dataField.includes('_unit_cost') || e.column.dataField.includes('_qty')) {
        e.cellElement.style.backgroundColor = '#e6f7ff'; // 🔥 لون فاتح عند التعديل
      }
    }
  }
  onRowPrepared(e: any): void {
    if (e.rowType === 'data') {
      const status = e.data?.status ?? 0;  
      e.rowElement.classList.remove(...Object.values(StatusClassesSite).flatMap((cls) => cls.split(' ')));
      const colorClasses = this._schedulerUtilities.getSiteStatusColor(status);
      colorClasses.split(' ').forEach((cls) => e.rowElement.classList.add(cls));
    }
  }
  
  onCancel() {
    this.isShowAddServiceMultiplePlotPopupVisible = false;
  }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  validateUniqueServiceName = (e: any) => {
    const serviceName = e.value; // Get current value being validated
    if (!serviceName) return false;
  
    // Check if the service_name already exists in gridDataSource
    const existingItem = this.plotServiceDataSources.find(
      (item) => item.service_name === serviceName
    );
  
    return !existingItem; // Return false if duplicate exists
  };
  GetPlotServicesById(plotid: string)
  {
    this._EditSiteAppServiceProxy.GetPlotServicesById(plotid).subscribe((data) => {
      const itemsArray = data.body.result.items;
      // this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
      this.plotServiceDataSources = itemsArray.map((item) => item.plotService);
      this.selectedhouse= this.plotServiceDataSources[0].houseID;
     console.log('selectedhouse', this.selectedhouse);
      console.log('this.plotServiceDataSources98', this.plotServiceDataSources);
    });
  }
  GetHouseServicesByHouseId(Houseid: string)
  {
    this._EditSiteAppServiceProxy.GetHouseServicesByHouseId(Houseid).subscribe((data) => {
      const itemsArray = data.body.result.items;
      // this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
      this.plotServiceDataSources = itemsArray.map((item) => item.houseService);
      // this.selectedhouse= this.plotServiceDataSources[0].houseID;
    //  console.log('selectedhouse', this.selectedhouse);
      console.log('this.GetHouseServicesByHouseId', this.plotServiceDataSources);
    });
  }
  public static readonly STATUSES: TaskStatus[] = [
    new TaskStatus(1, 'Not Started', 'schedule',     'NOT_STARTED'),
    new TaskStatus(2, 'In Progress', 'autorenew',   'IN_PROGRESS'),
    new TaskStatus(3, 'Deferred',    'pause',       'DEFERRED'),
    new TaskStatus(4, 'Need Assistance', 'help_outline', 'NEED_ASSISTANCE'),
    new TaskStatus(5, 'Completed',   'check_circle', 'COMPLETED'),
  ];
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };
//  text: this.IsEditSite ? 'Update' : 'Save'"
  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.saveServiceForPlots();
    },
  };
  private mapPlotModelToDto(plotModel: plotUpdateModel): PlotDto {
    const dto = new PlotDto();
    dto.id = plotModel.id; // Ensure these properties exist and are compatible
    dto.siteid = Number(this.plotData.siteId); // Convert if necessary
    dto.plot_ref = plotModel.plot_ref;
    dto.houseid = plotModel.houseid;
    dto.plot_status = plotModel.plot_status;
    dto.customerid = plotModel.customerid;
    dto.deleted = plotModel.deleted;
    dto.house_name = plotModel.house_name;
    dto.tmp = plotModel.tmp;
  
    // Map other necessary fields...
    return dto;
  }
  
  private savePlot(): Observable<number> {
    this.plotmodelData.plot_ref = this.plotReference.trim();
    this.plotmodelData.houseid = this.selectedhouse!;
    this.plotmodelData.plot_status = 0; 
    this.plotmodelData.customerid = 0; 
    this.plotmodelData.deleted = false;
    this.plotmodelData.siteid = Number(this.plotData.siteId);
    this.plotmodelData.house_name = this.getHouseName(this.selectedhouse).trim();
    this.plotmodelData.tmp = 0; 

    return this._EditSiteAppServiceProxy.SaveNewPlot(this.plotmodelData)
      .pipe(
        take(1),
        tap((newPlotId: number) => {
          console.log('Plot saved successfully with ID:', newPlotId);
          this._schedulerCommand.ShowMessage(`Plot saved successfully`, MessagesTypes.success);
             this.closePopup(true);
             this.MainGridUpdated.emit();
        }),
        catchError(error => {
          console.error('Error saving plot:', error);
          this._schedulerCommand.ShowMessage('Failed to save plot.', MessagesTypes.error);
          return throwError(error);
        })
      );
}

  private getHouseName(houseId: number): string | undefined {
    const selectedHouse = this.plothouseDataSource.find(house => house.house_id === houseId);
    return selectedHouse ? selectedHouse.house_name : undefined;
  }
 
 
  private updatePlot(): Observable<void> {
    this.plotmodelData.id =Number(this.plotData.plotid);
    this.plotmodelData.plot_ref = this.plotReference.trim();
    this.plotmodelData.houseid = this.selectedhouse!;
    this.plotmodelData.plot_status = 0;
    this.plotmodelData.customerid = 0;
    this.plotmodelData.deleted = false;
    this.plotmodelData.siteid = Number(this.plotData.siteId);
    this.plotmodelData.house_name = this.getHouseName(this.selectedhouse).trim();
    this.plotmodelData.tmp = 0;
  
    return this._EditSiteAppServiceProxy.UpdatePlot(this.plotmodelData)
      .pipe(
        take(1),
        tap(() => {
          console.log('Plot updated successfully');
          this._schedulerCommand.ShowMessage('Plot updated successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit();
          this.closePopup(true);
        }),
        catchError(error => {
          console.error('Error updating plot:', error);
          this._schedulerCommand.ShowMessage('Failed to update plot.', MessagesTypes.error);
          return throwError(error);
        })
      );
  }

 
   
  GetMaintServiceDetails(){
    {
      this._EditSiteAppServiceProxy.GetMaintServiceDetails().subscribe((data) => {
        const itemsArray = data.body.result.items;
        // this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
        this.AllServiceDataSources = itemsArray.map((item) => item.maint_service);
      //  console.log('this.AllServiceDataSources', this.AllServiceDataSources);
      });
    }
  }
  saveUpdatedRow(updatedData: any): Observable<any> {
    if (updatedData.plotid) {
        return this._EditSiteAppServiceProxy.UpdatePlotService(updatedData)
            .pipe(
                take(1),
                tap(() => console.log(`Saved row:`, updatedData))
            );
    }
    return of(null); // ✅ إرجاع `Observable` فارغ عند عدم وجود `plotid`
}

prepareAndSavePlotServices(): Observable<any>[] {
  let saveRequests: Observable<any>[] = [];
  this.copiedRows.forEach(row => {
      const serviceKeys = Object.keys(row).filter(key => key.startsWith('service_') && key.endsWith('_unit_cost'));

      serviceKeys.forEach(serviceKey => {
          const serviceName = serviceKey.replace('service_', '').replace('_unit_cost', '');

          const plotServiceDto = new Plot_serviceDto();

          Object.assign(plotServiceDto, {
              id: row[`service_${serviceName}_id`] || 0,
              serviceID: 0,
              jobid: 0,
              status: 0,
              assignedid: 0,
              scheduled: DateTime.local(),
              completed: DateTime.local(),
              service_name: serviceName,
              siteid: this.plotData.siteId,
              houseID: this.selectedhouse ?? 0,
              priority: 0,
              plotid: row.plotid, 
              price: row[`service_${serviceName}_totalPrice`] ?? 0,
              sell: 0,
              time: 0,
              calloffid_remove: 0,
              assigned: 'test',
              callref: 0,
              // inisitals: 'test12345678tutututut',
              inisitals: row.inisitals?.trim() ? row.inisitals : "N/A", // ✅ Ensure `inisitals` is always provided

              permetre: false,
              qty: row[`service_${serviceName}_qty`] ?? 0,
              unit_cost: row[`service_${serviceName}_unit_cost`] ?? 0,
              qty_complete: 0,
              duplicated: false,
              // last_update: DateTime.local(),
              last_update:  "14:30:00" ,
              deleted: false,
              plotReference: row.plotReference ?? '',
              init: null, 
              
              toJSON: function () {
                  return {
                      ...this,
                      scheduled: this.scheduled.toISO(),
                      completed: this.completed.toISO(),
                      last_update: this.last_update.toISO()
                  };
              }
          });

          console.log('Sending Plot Service:', plotServiceDto.toJSON()); // ✅ طباعة البيانات بعد التحويل

          if (plotServiceDto.id === 0) {
              saveRequests.push(this._EditSiteAppServiceProxy.SaveNewPlotServicemultiple(plotServiceDto).pipe(take(1)));
          } else {
              saveRequests.push(this._EditSiteAppServiceProxy.UpdatePlotService(plotServiceDto).pipe(take(1)));
          }
      });
  });

  return saveRequests;
}



executeSaveRequests(saveRequests: Observable<any>[]) {
  if (saveRequests.length === 0) {
      this.isSaving = false;
      this._schedulerCommand.ShowMessage('No plot services to save.', MessagesTypes.info);
      return;
  }

  forkJoin(saveRequests).subscribe({
      next: () => {
          this._schedulerCommand.ShowMessage('All plot services saved successfully.', MessagesTypes.success);
          this.closePopup(true);
          this.MainGridUpdated.emit();
      },
      error: (error) => {
          console.error('Failed to save plot services:', error);
          this._schedulerCommand.ShowMessage('Failed to save some plot services.', MessagesTypes.error);
      },
      complete: () => {
          this.isSaving = false;
      }
  });
}

// onSave(): void {
//   if (!this.validateForm()) {
//       this._schedulerCommand.ShowMessage('Please fill out all required fields.', MessagesTypes.warning);
//       return;
//   }

//   this.isSaving = true; // منع الحفظ المتكرر
//   let saveRequests: Observable<any>[] = this.prepareAndSavePlotServices();

//   if (saveRequests.length === 0) {
//       this._schedulerCommand.ShowMessage('No plot services to save.', MessagesTypes.info);
//       this.isSaving = false;
//       return;
//   }

//   this.executeSaveRequests(saveRequests);
// }

saveServiceForPlots(): void {
  if (!this.selectedService || this.copiedRows.length === 0) {
    this._schedulerCommand.ShowMessage(
      'Please select a service and ensure rows are available.',
      MessagesTypes.warning
    );
    return;
  }

  this.isSaving = true; // Prevent multiple saves
debugger
  const serviceName = this.selectedService; 
  const newColumnField = `service_${serviceName}`;

  let saveRequests: Observable<any>[] = [];

  this.copiedRows.forEach(row => {
    const plotServiceDto = new Plot_serviceDto();

    Object.assign(plotServiceDto, {
      id: 0,  // New entry, so id is 0
      plotid: row.plotid,
      service_name: serviceName,
      unit_cost: row[`${newColumnField}_unit_cost`] ?? 0,
      qty: row[`${newColumnField}_qty`] ?? 0,
      price: row[`${newColumnField}_totalPrice`] ?? 0,
      siteid: this.plotData.siteId,
      houseID: this.selectedhouse ?? 0,
      assignedid: 0,
      scheduled: DateTime.local().toISO(),
      completed: DateTime.local().toISO(),
      // last_update: DateTime.local().toISO(),
      status: 0,
      assigned: '',
      callref: 0,
      inisitals: 'test12345',
      permetre: false,
      calloffid_remove: 0,
      priority: 0,
      sell: 0,
      time: 0,
      qty_complete: 0,
      duplicated: false,
      deleted: false,
      last_update: '14:30:00',
      plotReference: row.plotReference ?? '',
      init: null
    });

    console.log('Saving Service for Plot:', plotServiceDto);

    saveRequests.push(this._EditSiteAppServiceProxy.SaveNewPlotServicemultiple(plotServiceDto).pipe(take(1)));
  });

  if (saveRequests.length === 0) {
    this.isSaving = false;
    this._schedulerCommand.ShowMessage('No services to save.', MessagesTypes.info);
    return;
  }

  // Execute all save requests in parallel
  forkJoin(saveRequests).subscribe({
    next: () => {
      this._schedulerCommand.ShowMessage('All services saved successfully.', MessagesTypes.success);
      this.closePopup(true);
      this.MainGridUpdated.emit();
    },
    error: (error) => {
      console.error('Failed to save services:', error);
      this._schedulerCommand.ShowMessage('Failed to save some services.', MessagesTypes.error);
    },
    complete: () => {
      this.isSaving = false;
    }
  });
}


}
