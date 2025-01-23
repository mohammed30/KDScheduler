import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { calloffUpdateModel, plotUpdateModel } from '../../models/calloff-model';
import { StatusClassesWithGradient, StatusClassesWithoutGradient } from '@app/main/schedule/Enums/status-classes';
import { SchedulerUtilitiesService } from '@app/main/schedule/services/scheduler-utilities.service';

@Component({
  selector: 'app-add-edit-plot',
  templateUrl: './add-edit-plot.component.html',
  styleUrls: ['./add-edit-plot.component.css'],
})
export class AddEditPlotComponent implements OnInit {
  @Input() isPopupVisible: boolean;
  // @Input() IsEdit: boolean;
  // @Input() plotId: string;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: calloffUpdateModel;
  @Input() plotData: plotUpdateModel;
  isShowAddNewPlotPopupVisible: boolean = true; 
  plotReference: string = ''; 
  houseType: string = ''; 
  plotServiceDataSources: any[] = []; 
  isSaving = false;
  plothouseDataSource: any;
  selectedhouse: any;
  constructor(private _schedulerCommand: schedulerCommandService,private _schedulerQuery: schedulerQueryService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,public _schedulerUtilities: SchedulerUtilitiesService
     ) {}
  ngOnInit(): void {
    this.GetHouseDetails(this.plotData.siteId);
    if (this.plotData.IsEdit== true) {
      this.plotReference =this.plotData.plotref;
      this.GetPlotServicesById(this.plotData.plotid);
    }
  }

  GetHouseDetails(siteid: string) {
    this._EditSiteAppServiceProxy
        .GetHouseDetails(siteid)
        .pipe()
        .subscribe({
            next: (response) => {
                const itemsArray = response.body.result.items;
                this.plothouseDataSource = itemsArray.map((item) => item.house);
                console.log('plothouseDataSource',this.plothouseDataSource )
            },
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
  onRowPrepared(e: any): void {
     if (e.rowType === 'data') {
       const status = e.data.status;
       const typeId = e.data.typeId;
 
       e.rowElement.classList.remove(...Object.values(StatusClassesWithoutGradient).flatMap((cls) => cls.split(' ')));
       const colorClasses = this._schedulerUtilities.getStatusColor(status, typeId);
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
  GetHouseServicesByHouseId(plotid: string)
  {
    this._EditSiteAppServiceProxy.GetHouseServicesByHouseId(plotid).subscribe((data) => {
      const itemsArray = data.body.result.items;
      // this.plotServiceDataSource= itemsArray.map((item) => item.plotService);
      this.plotServiceDataSources = itemsArray.map((item) => item.houseService);
      // this.selectedhouse= this.plotServiceDataSources[0].houseID;
    //  console.log('selectedhouse', this.selectedhouse);
      console.log('this.GetHouseServicesByHouseId', this.plotServiceDataSources);
    });
  }
  
  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closePopup(false),
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => {
      this.onSave();
    },
  };
  onSave() {
    // console.log('Saving Data:', this.plotReference, this.houseType, this.services);
    this.isShowAddNewPlotPopupVisible = false;
  }
  onHouseTypeSelectionChanged(e) {
    debugger;
    var  house_id = e.selectedItem.house_id;
    // console.log('House Type Selected:', e.selectedItem.name);
    // this.plotId ="61804"
    // this.GetPlotServicesById(this.plotData.plotid);
    if (this.plotData.IsEdit== false){
    this.GetHouseServicesByHouseId(house_id);
  }
  }
}
