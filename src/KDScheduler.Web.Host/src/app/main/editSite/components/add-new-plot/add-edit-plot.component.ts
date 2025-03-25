import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy, TaskStatus } from '../../editSite.service';
import { catchError, take, tap, throwError, switchMap, map, of } from 'rxjs';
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
      this.selectedhouse = Number(this.plotData.houseType);
      this.plotmodelData = this.mapPlotModelToDto(this.plotmodelData);
      this.GetPlotServicesById(this.plotData.plotid.toString());
    }
  }
  private validateForm(): boolean {
    // Check if plot reference is empty
    if (!this.plotReference.trim()) {
      this._schedulerCommand.ShowMessage('Plot reference is required.', MessagesTypes.warning);
      return false;
    }
    
    // Check for duplicate plot names when adding new plot
    if (!this.plotData.IsEdit && this.plotData.existingPlotNames) {
      const normalizedPlotRef = this.plotReference.trim().toLowerCase();
      const isDuplicate = this.plotData.existingPlotNames.some(
        name => name.trim().toLowerCase() === normalizedPlotRef
      );
      
      if (isDuplicate) {
        this._schedulerCommand.ShowMessage('Plot reference already exists. Please use a different name.', MessagesTypes.warning);
        return false;
      }
    }

    // Check if house type is selected
    if (this.selectedhouse === null) {
      this._schedulerCommand.ShowMessage('House type is required.', MessagesTypes.warning);
      return false;
    }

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
    //  console.log('selectedhouse', this.selectedhouse);
      // console.log('this.plotServiceDataSources98', this.plotServiceDataSources);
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
      // console.log('this.GetHouseServicesByHouseId', this.plotServiceDataSources);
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
    // 1) Prepare the main plot data for saving.
    this.plotmodelData.plot_ref   = this.plotReference.trim();
    this.plotmodelData.houseid    = this.selectedhouse!;
    this.plotmodelData.plot_status= 0;
    this.plotmodelData.customerid = 0;
    this.plotmodelData.deleted    = false;
    this.plotmodelData.siteid     = Number(this.plotData.siteId);
  
    // If you store/need the house's name:
    const houseName = this.getHouseName(this.selectedhouse);
    this.plotmodelData.house_name = houseName ? houseName.trim() : '';
    this.plotmodelData.tmp        = 0;
  
    // 2) First, call the service to save the Plot itself.
    return this._EditSiteAppServiceProxy.SaveNewPlot(this.plotmodelData).pipe(
      take(1),
      // 3) switchMap so we can use the newly returned Plot ID in subsequent calls
      switchMap((response: any) => {
        // Extract the actual plot ID from the response object
        const newPlotId = response.result;
        console.log('Plot saved successfully with ID:', newPlotId);
  
        // 4) If no services to save, just return the plot ID immediately
        if (!this.plotServiceDataSources || this.plotServiceDataSources.length === 0) {
          return of(newPlotId);
        }
  
        // 5) Build an array of Observables to either create or update each plot service
        const requests: Observable<any>[] = [];
  
        for (const row of this.plotServiceDataSources) {
          // Construct a new Plot_serviceDto for each row
          const model = new Plot_serviceDto();
  
          // Use plotid (lowercase) to match the property in Plot_serviceDto
          model.plotid       = newPlotId;
          model.houseID      = this.selectedhouse!;
          model.plotReference= this.plotReference.trim();
  
          // Copy fields from the row
          model.serviceID    = row.serviceID;
          model.price        = row.price;
          model.service_name = row.service_name ? row.service_name.trim() : '';
          model.unit_cost    = row.unit_cost;
          model.qty          = row.qty;
          model.callref      = row.callref;
          model.assigned     = row.assigned;
          model.priority     = row.priority || 0;
          model.siteid       = Number(this.plotData.siteId);
          model.deleted      = false;
          model.assignedid   = 0;
          model.scheduled    = DateTime.local();
          model.completed    = DateTime.local();
          model.sell         = row.sell || 0;
          model.time         = row.time || 0;
          model.calloffid_remove = row.calloffid_remove || 0;
          model.inisitals    = '0';
          model.permetre     = row.permetre || false;
          model.qty_complete = row.qty_complete || 0;
          model.duplicated   = row.duplicated || false;
          model.last_update  = '14:30:00';  // Or your desired logic/timestamp
  
          // 6) Distinguish new vs. existing row to decide insert vs. update
          if (!row.id || row.id === 0) {
            // New row => SaveNewPlotService
            requests.push(this._EditSiteAppServiceProxy.SaveNewPlotService(model));
          } else {
            // Existing row => set the model ID and update
            model.id = row.id;
            requests.push(this._EditSiteAppServiceProxy.SaveNewPlotService(model));
          }
        }
        
        // 7) Send all service saves/updates in parallel via forkJoin
        return forkJoin(requests).pipe(
          map(() => {
            console.log('All plot services saved/updated for Plot ID:', newPlotId);
            // Return the Plot ID as a success result
            return newPlotId;
          }),
          catchError((err) => {
            console.error('Error saving plot services:', err);
            // We still return the plot ID (plot was saved),
            // even though the services might have failed
            return of(newPlotId);
          }),
        );
      }),
      
      // 8) If saving the plot itself fails, catch it here
      catchError((error) => {
        console.error('Error saving plot:', error);
        // Re-throw so you can handle it in your subscribe
        return throwError(() => error);
      }),
    );
  }
  
  
  
  

  private getHouseName(houseId: number): string | undefined {
    const selectedHouse = this.plothouseDataSource.find(house => house.house_id === houseId);
    return selectedHouse ? selectedHouse.house_name : undefined;
  }

  onSave(): void {
    if (!this.validateForm()) {
      // this._schedulerCommand.ShowMessage('Please fill out all required fields.', MessagesTypes.warning);
      return;
    }
  
    this.isSaving = true;
  
    if (this.plotData.IsEdit) {
      // Update existing plot
      this.updatePlot().subscribe({
        next: () => {
          this._schedulerCommand.ShowMessage('Plot updated successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit();
          this.closePopup(true);
          this.isSaving = false;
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
          this.isSaving = false;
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
    // Prepare plot data
    this.plotmodelData.id = Number(this.plotData.plotid);
    this.plotmodelData.plot_ref = this.plotReference.trim();
    this.plotmodelData.houseid = this.selectedhouse!;
    this.plotmodelData.plot_status = 0;
    this.plotmodelData.customerid = 0;
    this.plotmodelData.deleted = false;
    this.plotmodelData.siteid = Number(this.plotData.siteId);
    
    const houseName = this.getHouseName(this.selectedhouse);
    this.plotmodelData.house_name = houseName ? houseName.trim() : '';
    this.plotmodelData.tmp = 0;
  
    // Update the plot
    return this._EditSiteAppServiceProxy.UpdatePlot(this.plotmodelData)
      .pipe(
        take(1),
        switchMap((response: any) => {
          // Handle response, which might return the updated ID in response.result
          const plotId = response && response.result ? response.result : this.plotmodelData.id;
          console.log('Plot updated successfully with ID:', plotId);
          
          // If no services to update, just return void immediately
          if (!this.plotServiceDataSources || this.plotServiceDataSources.length === 0) {
            return of(void 0);
          }
          
          // Build an array of Observables to either create or update each plot service
          const requests: Observable<any>[] = [];
          
          for (const row of this.plotServiceDataSources) {
            // Construct a new Plot_serviceDto for each row
            const model = new Plot_serviceDto();
            
            // Set the plot ID and other common fields
            model.plotid = plotId;
            model.houseID = this.selectedhouse!;
            model.plotReference = this.plotReference.trim();
            
            // Copy fields from the row
            model.serviceID = row.serviceID;
            model.price = row.price;
            model.service_name = row.service_name ? row.service_name.trim() : '';
            model.unit_cost = row.unit_cost;
            model.qty = row.qty;
            model.callref = row.callref;
            model.assigned = row.assigned;
            model.priority = row.priority || 0;
            model.siteid = Number(this.plotData.siteId);
            model.deleted = false;
            model.assignedid = 0;
            model.scheduled = DateTime.local();
            model.completed = DateTime.local();
            model.sell = row.sell || 0;
            model.time = row.time || 0;
            model.calloffid_remove = row.calloffid_remove || 0;
            model.inisitals = '0';
            model.permetre = row.permetre || false;
            model.qty_complete = row.qty_complete || 0;
            model.duplicated = row.duplicated || false;
            model.last_update = '14:30:00';
            
            // Distinguish new vs. existing row to decide insert vs. update
            if (!row.id || row.id === 0) {
              // New row => SaveNewPlotService
              requests.push(this._EditSiteAppServiceProxy.SaveNewPlotService(model));
            } else {
              // Existing row => set the model ID and update
              model.id = row.id;
              requests.push(this._EditSiteAppServiceProxy.UpdatePlotService(model));
            }
          }
          
          // Send all service saves/updates in parallel via forkJoin
          return forkJoin(requests).pipe(
            map(() => {
              console.log('All plot services saved/updated for Plot ID:', plotId);
              // Return void as success result
              return;
            }),
            catchError((err) => {
              console.error('Error updating plot services:', err);
              // We still return void (plot was updated), even though the services might have failed
              return of(void 0);
            }),
          );
        }),
        
        // If updating the plot itself fails, catch it here
        catchError((error) => {
          console.error('Error updating plot:', error);
          // Re-throw so you can handle it in your subscribe
          return throwError(() => error);
        }),
      );
  }
  onRowUpdated(e: any): void {
    const updatedData = e.data;  
    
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
        next: () => {
          this._schedulerCommand.ShowMessage('New plot service added successfully.', MessagesTypes.success);
          this.MainGridUpdated.emit(); // Refresh the grid
        },
        error: (error) => {
          console.error('Failed to add new plot service:', error);
          this._schedulerCommand.ShowMessage('Failed to add plot service.', MessagesTypes.error);
        }
      });
  }
  onHouseTypeSelectionChanged(e): void {
    this.selectedhouse = e.selectedItem ? e.selectedItem.house_id : null;
    const houseId = e.selectedItem.house_id;
    
    if (this.plotData.IsEdit) {
      this.GetPlotServicesById(this.plotData.plotid);
    } else {
      this.GetHouseServicesByHouseId(houseId);
    }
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
}
