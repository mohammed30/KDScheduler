import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy, TaskStatus } from '../../editSite.service';
import { catchError, take, tap, throwError } from 'rxjs';
import { forkJoin, Observable } from 'rxjs';
import { calloffUpdateModel, plotUpdateModel,plotModel } from '../../models/calloff-model';
import { StatusClassesSite, StatusClassesWithGradient, StatusClassesWithoutGradient } from '@app/main/schedule/Enums/status-classes';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';
import { Plot_serviceDto, PlotDto } from '@shared/service-proxies/service-proxies';
import { DateTime } from 'luxon';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
@Component({
  selector: 'app-add-edit-plot',
  templateUrl: './add-edit-plot.component.html',
  styleUrls: ['./add-edit-plot.component.css'],
})
export class AddEditPlotComponent implements OnInit ,OnChanges {
  statuses = TaskStatus.STATUSES;
  @Input() isPopupVisible: boolean;
  @Output() MainGridUpdated: EventEmitter<void> = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<boolean>();
  @Input() plotData: plotModel;

  newplotNId:any;
  isShowAddNewPlotPopupVisible: boolean = true; 
  plotReference: string = ''; 
  houseType: string = ''; 
  plotServiceDataSources: any[] = []; 
  isSaving = true;
  selectedhouse: number | null = null;
  plothouseDataSource: any;
  plotmodelData: PlotDto;
  AllServiceDataSources: any;

  constructor(private _schedulerCommand: schedulerCommandService,private _schedulerQuery: schedulerQueryService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,public _schedulerUtilities: SchedulerUtilitiesService
     ) {}
  ngOnChanges(changes: SimpleChanges): void {
   
  }
  ngOnInit(): void {
debugger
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
     debugger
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
  GetHouseDetails(siteid: string): Promise<void> {
    return new Promise((resolve, reject) => {
      this._EditSiteAppServiceProxy.GetHouseDetails(siteid)
        .pipe(take(1))
        .subscribe({
          next: (response) => {
            const itemsArray = response.body.result.items;
            this.plothouseDataSource = itemsArray.map((item) => item.house);
            console.log('Loaded House Details:', this.plothouseDataSource);
            resolve(); 
          },
          error: (error) => {
            console.error('Error loading house details:', error);
            reject(error); 
          }
        });
    });
  }
  
//   GetHouseDetails(siteid: string) {
//     this._EditSiteAppServiceProxy
//         .GetHouseDetails(siteid)
//         .pipe()
//         .subscribe({
//             next: (response) => {
//                 const itemsArray = response.body.result.items;
//                 this.plothouseDataSource = itemsArray.map((item) => item.house);
//                 console.log('plothouseDataSource',this.plothouseDataSource )
//             },
//         });
// }
  getTitle(): string {
    if (this.plotData.IsEdit ==true) {
      return 'Edit Plot'
    }
    else{
      return 'Add Plot'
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
    this.isShowAddNewPlotPopupVisible = false;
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
      this.onSave();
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
  // onSave(): void {
 
  // debugger
  //   if (!this.validateForm()) {
  //     this._schedulerCommand.ShowMessage('Please fill out all required fields.', MessagesTypes.warning);
  //     return;
  //   }
  //   if (this.plotData.IsEdit === false)
  //   {
  //   this.isSaving = true;
  
  //   this.savePlot().subscribe({
  //     next: (response: any) => {
  //       this.newplotNId=response.result;
        
  //       const models: Plot_serviceDto[] = this.mapToModels({ result:  this.newplotNId });
  
  //       if (models.length === 0) {
  //         this.isSaving = false;
  //         this._schedulerCommand.ShowMessage('No services to save.', MessagesTypes.info);
  //         this.closePopup(true);
  //         return;
  //       }
  
  //       const saveObservables = models.map(model => this.saveModel(model));
  
  //       forkJoin(saveObservables).subscribe({
  //         next: () => {
  //           this._schedulerCommand.ShowMessage('Plot added successfully.', MessagesTypes.success);
  //           // // this.closePopup(true);
  //           // this.MainGridUpdated.emit();
  //         },
  //         error: (error) => {
  //           console.error('Failed to save plot services:', error);
  //           this._schedulerCommand.ShowMessage('Failed to save plot .', MessagesTypes.error);
            
  //           this.isSaving = false;
  //         },
  //         complete: () => {
  //           this.isSaving = false;
  //           this.MainGridUpdated.emit();
  //         }
  //       });
  //     },
  //     error: (error) => {
  //       console.error('Failed to save plot:', error);
  //       this._schedulerCommand.ShowMessage('Failed to save plot.', MessagesTypes.error);
  //       this.isSaving = false;
  //     }
  //   });
  // }else {

  // }
  // }
  // onRowUpdated(e: any) {
  //   const updatedData = e.data;  
  //   console.log('Updated Row:', updatedData);
  
  //   if (updatedData.plotid) {
  //     this._EditSiteAppServiceProxy.UpdatePlotService(updatedData)
  //       .pipe(take(1))
  //       .subscribe({
  //         next: () => {
  //           this._schedulerCommand.ShowMessage('Plot service updated successfully.', MessagesTypes.success);
  //           this.MainGridUpdated.emit();
  //         },
  //         error: (error) => {
  //           console.error('Failed to update plot service:', error);
  //           this._schedulerCommand.ShowMessage('Failed to update plot service.', MessagesTypes.error);
  //         }
  //       });
  //   }
  // }
  // private updatePlot(): Observable<void> {
  //   this.plotmodelData.plot_ref = this.plotReference.trim();
  //   this.plotmodelData.houseid = this.selectedhouse!;
  //   this.plotmodelData.plot_status = 0;
  //   this.plotmodelData.customerid = 0;
  //   this.plotmodelData.deleted = false;
  //   this.plotmodelData.siteid = Number(this.plotData.siteId);
  //   this.plotmodelData.house_name = this.getHouseName(this.selectedhouse).trim();
  //   this.plotmodelData.tmp = 0;
  
  //   return this._EditSiteAppServiceProxy.UpdatePlot(this.plotmodelData)
  //     .pipe(
  //       take(1),
  //       tap(() => {
  //         console.log('Plot updated successfully');
  //       }),
  //       catchError(error => {
  //         console.error('Error updating plot:', error);
  //         return throwError(error);
  //       })
  //     );
  // }
  onSave(): void {
    if (!this.validateForm()) {
      this._schedulerCommand.ShowMessage('Please fill out all required fields.', MessagesTypes.warning);
      return;
    }
  
    if (this.plotData.IsEdit) {
      debugger
      // Update existing plot
      this.updatePlot().subscribe({
        next: () => {
          this._schedulerCommand.ShowMessage('Plot updated successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit();
          this.closePopup(true);
        },
        error: (error) => {
          console.error('Failed to update plot:', error);
          this._schedulerCommand.ShowMessage('Failed to update plot.', MessagesTypes.error);
          this.isSaving = false;
        }
      });
    } else {
      // Add new plot
      this.savePlot().subscribe({
        next: (newPlotId) => {
          this._schedulerCommand.ShowMessage('Plot added successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit();
          this.closePopup(true);
        },
        error: (error) => {
          console.error('Failed to save plot:', error);
          this._schedulerCommand.ShowMessage('Failed to save plot.', MessagesTypes.error);
          this.isSaving = false;
        }
      });
    }
  }
  private updatePlot(): Observable<void> {
    debugger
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
  onRowUpdated(e: any): void {
    debugger  
    const updatedData = e.data;  
    console.log('Updated Row:', updatedData);
  
    if (updatedData.plotid) {
      this._EditSiteAppServiceProxy.UpdatePlotService(updatedData)
        .pipe(take(1))
        .subscribe({
          next: () => {
            this._schedulerCommand.ShowMessage('Plot service updated successfully.', MessagesTypes.success);
            this.MainGridUpdated.emit(); // Refresh UI after update
          },
          error: (error) => {
            console.error('Failed to update plot service:', error);
            this._schedulerCommand.ShowMessage('Failed to update plot service.', MessagesTypes.error);
          }
        });
    }
  }
  onRowInserted(e: any): void {
    const newData = e.data;
    console.log("New row added:", newData);
  
    this._EditSiteAppServiceProxy.SaveNewPlotService(newData)
      .pipe(take(1))
      .subscribe({
        next: (response) => {
          this._schedulerCommand.ShowMessage('New plot service added successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit(); // Refresh the grid
        },
        error: (error) => {
          console.error('Failed to add new plot service:', error);
          this._schedulerCommand.ShowMessage('Failed to add plot service.', MessagesTypes.error);
        }
      });
  }
  onHouseTypeSelectionChanged(e) {
    debugger;
    this.selectedhouse = e.selectedItem ? e.selectedItem.house_id : null;
    var  house_id = e.selectedItem.house_id;
if (this.plotData.IsEdit== true) {
  this.GetPlotServicesById(this.plotData.plotid);
  
}
    
    // console.log('House Type Selected:', e.selectedItem.name);
    // this.plotId ="61804"
    
    if (this.plotData.IsEdit == false){
      debugger
    this.GetHouseServicesByHouseId(house_id);
  }
  }
  GetMaintServiceDetails(){
    {
      this._EditSiteAppServiceProxy.GetMaintServiceDetails().subscribe((data) => {
        const itemsArray = data.body.result.items;
        // this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
        this.AllServiceDataSources = itemsArray.map((item) => item.maint_service);
       console.log('this.AllServiceDataSources', this.AllServiceDataSources);
      });
    }
  }
    private mapToModels(plotResponse: { result: number, [key: string]: any }): Plot_serviceDto[] {

    
      const plotid = plotResponse?.result; 
    
      if (typeof plotid !== 'number') {
        console.error('Invalid plotid in response:', plotResponse);
        throw new Error('Plot ID is invalid or missing.');
    }

    const models: Plot_serviceDto[] = [];

    this.plotServiceDataSources.forEach(item => {
      if (item) {
      
        const model = new Plot_serviceDto();

        model.plotReference = this.plotReference;
        model.houseID = this.selectedhouse!;

        model.serviceID = item.serviceID;
        model.price = item.price;
        model.service_name = item.service_name.trim();
        model.unit_cost = item.unit_cost;
        model.qty = item.qty;
        model.callref = item.callref;
        model.assigned = item.assigned;

        model.id = 0; 
        model.priority = item.priority || 0;
        model.plotid = plotid;
        model.jobid = 0; 
        model.status = 0; 
        model.siteid = Number(this.plotData.siteId); 
        model.deleted = false;
        model.assignedid = 0; 
        model.scheduled = DateTime.local();
        model.completed = DateTime.local();
        model.sell = item.sell || 0;
        model.time = item.time || 0;
        model.calloffid_remove = item.calloffid_remove || 0;
        model.inisitals =  '0';
        model.permetre = item.permetre || false;
        model.qty_complete = item.qty_complete || 0;
        model.duplicated = item.duplicated || false;
        // model.last_update = DateTime.local().toISO();
        model.last_update = "14:30:00" ;
        models.push(model);
      }
    });

    return models;
  }
 
  /**
   * Saves a single model via the service.
   */
  private saveModel(model: Plot_serviceDto): Observable<any> {
    if (model.id === 0) {
      return this._EditSiteAppServiceProxy.SaveNewPlotService(model).pipe(take(1));
      this.MainGridUpdated.emit();
    } else {
      return this._EditSiteAppServiceProxy.UpdatePlotService(model).pipe(take(1));
      this.MainGridUpdated.emit();
    }
  }

}
