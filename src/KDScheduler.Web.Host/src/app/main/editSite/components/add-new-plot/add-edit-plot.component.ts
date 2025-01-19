import { Component, EventEmitter, Input, Output } from '@angular/core';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { calloffUpdateModel } from '../../models/calloff-model';

@Component({
  selector: 'app-add-edit-plot',
  templateUrl: './add-edit-plot.component.html',
  styleUrls: ['./add-edit-plot.component.css'],
})
export class AddEditPlotComponent {
  @Input() isPopupVisible: boolean;
  @Input() IsEdit: boolean;
  @Output() onClose = new EventEmitter<boolean>();
  @Input() callOffData: calloffUpdateModel;
  isShowAddNewPlotPopupVisible: boolean = true; // Controls popup visibility
  plotReference: string = ''; // Plot reference value
  houseType: string = ''; // Selected house type
  plotServiceDataSources: any[] = []; // Data source for the grid
  houseTypes = [
    { id: 1, name: 'Type A' },
    { id: 2, name: 'Type B' },
    { id: 3, name: 'Type C' },
  ]; // Dropdown data source for house types
  constructor(private _schedulerCommand: schedulerCommandService,private _schedulerQuery: schedulerQueryService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
     ) {}
  services = [
    { serviceType: '', pricePerMeter: 0, quantity: 0, price: 0, callOff: '', scheduled: '', assignedTo: '', complete: false },
  ]; // Data source for the grid

  columns = [
    { dataField: 'serviceType', caption: 'Service Type', width: 150, allowEditing: true },
    { dataField: 'pricePerMeter', caption: 'Price / m', width: 100, dataType: 'number', allowEditing: true },
    { dataField: 'quantity', caption: 'Qty', width: 100, dataType: 'number', allowEditing: true },
    { dataField: 'price', caption: 'Price', width: 100, dataType: 'number', allowEditing: true },
    { dataField: 'callOff', caption: 'Call Off', width: 150, allowEditing: true },
    { dataField: 'scheduled', caption: 'Scheduled', width: 150, allowEditing: true },
    { dataField: 'assignedTo', caption: 'Assigned To', width: 150, allowEditing: true },
    { dataField: 'complete', caption: 'Complete', width: 100, dataType: 'boolean', allowEditing: true },
  ]; // Table columns configuration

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
      console.log('IsEdit', this.IsEdit);
    });
  }
  onSave() {
    console.log('Saving Data:', this.plotReference, this.houseType, this.services);
    this.isShowAddNewPlotPopupVisible = false;
  }
  onHouseTypeSelectionChanged(e) {
    debugger;
    // console.log('House Type Selected:', e.selectedItem.name);
    this.GetPlotServicesById("61809");
  }
}
