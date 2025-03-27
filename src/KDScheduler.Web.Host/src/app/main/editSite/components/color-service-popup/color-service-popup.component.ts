class Color extends ColoursDto {
  selected: boolean = false;
}

import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ColoursDto, Plot_coloursDto } from '@shared/service-proxies/service-proxies';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';

import { take } from 'rxjs';
import { InputModalityDetector } from '@node_modules/@angular/cdk/a11y';
import { plotModel } from '../../models/calloff-model';
import { EditSiteAppServiceProxy } from '../../editSite.service';
import { ConsoleLogger } from '@node_modules/@microsoft/signalr/dist/esm/Utils';
import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';

@Component({
  selector: 'app-color-service-popup',
  templateUrl: './color-service-popup.component.html',
  styleUrls: ['./color-service-popup.component.css'],
})
export class colorServiceComponent implements OnChanges, OnInit {
  @Input() isPopupVisible: boolean;
  // @Input() isColorPopupVisible = false;
  @Input() currentColor = '';
  @Input() plotId: string;
  @Input() plotData:  plotModel;
  @Output() onSelectedColor = new EventEmitter<number[]>();
  @Output() MainGridUpdated: EventEmitter<void> = new EventEmitter<void>();
  @Output() onColorsSaved = new EventEmitter<void>();

  isShowColorsServicepopupVisible: boolean = true;
  @Output() onClose = new EventEmitter<boolean>();

  isShowCalloffColorsSitepopupVisible:boolean=false;
  colours: ColoursDto[] = [];
  listOfSelectedColors: number[] = [];
  standardColors: Color[] = [];
  specialColors: Color[] = [];
  colorGroups = [];
  filteredColorGroups = [];
  searchTerm: string = '';
  colorLookupData: any[];
  AllServiceDataSources: any;
  

  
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
    onClick: () => this.saveColors(),
  };
  AllColoursDataSource: any;
  showColorsPopup(){
    this.isShowCalloffColorsSitepopupVisible=true;
  }
  closeCalloffColors(){
this.isShowCalloffColorsSitepopupVisible=false
  }
  
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  plotServiceColorsDataSources: any;

  constructor( private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private schedulerQueryService: schedulerQueryService, private _schedulerCommand: schedulerCommandService,) {}
  ngOnInit(): void {
    this.GetMaintServiceDetails();
    this.GetPlotColors(this.plotData.plotid);
    this.GetAllColours();
    // this.loadAllColors()
  }

  ngOnChanges(): void {
    this.GetPlotColors(this.plotData.plotid);
  }
  getColorById(colorId: number): string {
    const color = this.colorLookupData.find(c => c.id === colorId);
    return color ? color.hexColor : '#CCCCCC'; // Default if not found
}
getColor(hexColor: string | undefined): string {
  if (!hexColor) return '#CCCCCC'; // Default color if missing
  // If hexColor is actually an RGB number, convert it
  if (typeof hexColor === 'number') {
    return this.convertRGBToHex(hexColor);
  }
  return hexColor;
}
saveColors() {
  if (!this.plotServiceColorsDataSources || this.plotServiceColorsDataSources.length === 0) {
    this._schedulerCommand.ShowMessage('No colors selected to save.', MessagesTypes.warning);
    return;
  }

  // Show loading indicator
  this._schedulerCommand.ShowMessage('Saving colors...', MessagesTypes.info);

  const saveRequests = this.plotServiceColorsDataSources.map((item) => {
    const model = new Plot_coloursDto({
      id: this.isGuid(item.id) ? null : item.id,
      service_name: item.service_name.trim() || "Default Service",
      sub_Service_Name: item.sub_Service_Name.trim() || " ",
      colour_ID: item.colour_ID,
      plotid: Number(this.plotData?.plotid) || null,
    });

    return this._EditSiteAppServiceProxy.saveColorService(model).pipe(take(1));
  });

  Promise.all(saveRequests.map(req => req.toPromise()))
    .then(() => {
      this._schedulerCommand.ShowMessage('Plot colors saved successfully.', MessagesTypes.success);
      
      // First refresh the local grid to show updated colors
      this.refreshGrid();
      
      // Then notify parent component to refresh main grid
      this.MainGridUpdated.emit();
      
      // Close popup and notify parent that colors were saved
      this.isPopupVisible = false;
      this.onClose.emit(true);
      this.onColorsSaved.emit();
    })
    .catch((error) => {
      console.error('Error saving plot colors:', error);
      this._schedulerCommand.ShowMessage('Failed to save Plot colors.', MessagesTypes.error);
    });
}
refreshGrid() {
  if (this.plotData?.plotid) {
    // Clear any cached data first
    this.plotServiceColorsDataSources = [];
    
    // Fetch fresh data from the server
    this._EditSiteAppServiceProxy.GetPlotColors(this.plotData.plotid)
      .pipe(take(1))
      .subscribe({
        next: (data) => {
          const itemsArray = data.body.result;
          this.plotServiceColorsDataSources = itemsArray.map((item) => item.plotColours);
          
          // Log success for debugging
          console.log('Plot colors refreshed successfully:', this.plotServiceColorsDataSources.length);
        },
        error: (err) => {
          console.error('Error refreshing plot colors:', err);
          this._schedulerCommand.ShowMessage('Failed to refresh plot colors.', MessagesTypes.error);
        }
      });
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
onRowInserted(event) {
  const newColor = event.data;

  if (!newColor.service_name || !newColor.sub_Service_Name || !newColor.colour_ID) {
    this._schedulerCommand.ShowMessage('Please fill in all required fields.', MessagesTypes.warning);
    return;
  }

  const model = new Plot_coloursDto({
    id: null, // New row should not have an ID
    service_name: newColor.service_name.trim(),
    sub_Service_Name: newColor.sub_Service_Name.trim(),
    colour_ID: newColor.colour_ID,
    plotid:Number( this.plotData?.plotid)|| null,
  });

  this._EditSiteAppServiceProxy.saveColorService(model).subscribe({
    next: (response) => {
      this._schedulerCommand.ShowMessage('Plot color added successfully.', MessagesTypes.success);
      this.GetPlotColors(this.plotData.plotid); // Refresh grid after saving
    },
    error: (err) => {
      this._schedulerCommand.ShowMessage('Failed to add Plot color.', MessagesTypes.error);
    },
  });
}
onRowRemoved(event) {
  const deletedRow = event.data;
  if (deletedRow && deletedRow.id) {
    this.GetPlotColors(this.plotData.plotid);
    this.MainGridUpdated.emit();
  }
}
isGuid(value: any): boolean {
  if (!value) return false; // Ensure empty/null values are not treated as GUIDs
  const guidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  return guidRegex.test(value);
}
getColorNameById(colorId: number): string {
  // console.log(colorId,'colorId');
    const color = this.colorLookupData.find(c => c.id === colorId);
    return color ? color.colour_Name : 'Unknown'; // Default if not found
}

onColorChanged(event: any, data: any) {
  const selectedColor = this.AllColoursDataSource.find(c => c.id === event.value);
  if (selectedColor) {
    data.data.colour_ID = selectedColor.id;
    // console.log('selectedColor:', selectedColor);
  }
}
convertRGBToHex(rgb: number): string {
  if (!rgb) return '#000000';  
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  return (
    '#' +
    [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('')
  ).toUpperCase();
}

onSelectionChanged(selectedRowKeys, cellInfo, dropDownBoxComponent) {
  if (selectedRowKeys.length > 0) {
    const selectedColorId = selectedRowKeys[0];
    // Find the selected color from AllColoursDataSource
    const selectedColor = this.AllColoursDataSource.find(color => color.id === selectedColorId);

    // Find the row in plotServiceColorsDataSources and update it
    const rowIndex = this.plotServiceColorsDataSources.findIndex(item => item.id === cellInfo.data.id);
    if (rowIndex !== -1 && selectedColor) {
      this.plotServiceColorsDataSources[rowIndex].colour_ID = selectedColorId;
      this.plotServiceColorsDataSources[rowIndex].hexColor = selectedColor.rgb; // Update the hex color
      // Force grid refresh for this row
      const gridInstance = cellInfo.component.getDataGrid();
      if (gridInstance) {
        gridInstance.repaintRows([rowIndex]);
      }
    }

    cellInfo.setValue(selectedColorId);
    dropDownBoxComponent.close();
  }
}


 

getSelectedRowKeys<T>(value: T): T[] {
  return value !== null && value !== undefined ? [value] : [];
}
dropDownOptions = { width: 350 };
  GetPlotColors(plotid: string) {
    this._EditSiteAppServiceProxy.GetPlotColors(plotid).subscribe((data) => {
        const itemsArray = data.body.result;
        this.plotServiceColorsDataSources = itemsArray.map((item) => item.plotColours);
        // this.colorLookupData = this.extractUniqueColors(this.plotServiceColorsDataSources);
        // console.log('plotServiceColorsDataSources:', this.plotServiceColorsDataSources);
        // console.log('colorLookupData:', this.colorLookupData);
    });
}
  extractUniqueColors(colorsList: any[]): any[] {
    const uniqueColorsMap = new Map();
    colorsList.forEach(color => {
        if (!uniqueColorsMap.has(color.colour_ID)) {
            uniqueColorsMap.set(color.colour_ID, {
                id: color.colour_ID,
                colour_Name: color.colour_Name.trim(),
                hexColor: color.hexColor.trim()
            });
        }
    });

    return Array.from(uniqueColorsMap.values());
}

loadAllColors() {
  this.colorLookupData = [...this.AllColoursDataSource];
}
GetAllColours(){
     this._EditSiteAppServiceProxy
            .getColors()
            .pipe()
            .subscribe({
                next: (response) => {
                    const itemsArray = response.body.result.items;
                    // console.log(response, "this.responsee");
                    this.AllColoursDataSource= itemsArray.map((item) => item.colours);
                    // console.log(this.AllColoursDataSource, "this.AllColoursDataSource5555");
                    const allColors = itemsArray.reduce((acc, x) => acc.concat(x.colours), []);
                    this.AllColoursDataSource = allColors;
                    this.colorLookupData = allColors;
                  
                },
            });
    }

  private mapColors(colorDtos: ColoursDto[]): Color[] {
    return colorDtos.map((col) => {
      const color = new Color();
      Object.assign(color, col);
      color.selected = false;
      return color;
    });
  }

  private selectInitialColors(): void {
    const colorList = this.currentColor
      .trim()
      .split(',')
      .map((color) => color.trim());

    colorList.forEach((colorId) => {
      const id = +colorId;
      const colorInStandard = this.findAndSelectColor(this.standardColors, id);
      if (!colorInStandard) {
        this.findAndSelectColor(this.specialColors, id);
      }
    });
  }

  private findAndSelectColor(colors: Color[], id: number): boolean {
    const color = colors.find((c) => c.id === id);
    if (color) {
      color.selected = true;
      if (!this.listOfSelectedColors.includes(color.id)) this.listOfSelectedColors.push(color.id);
      return true;
    }
    return false;
  }

  filterColors(): void {
    const term = this.searchTerm.toLowerCase();
    this.filteredColorGroups = this.colorGroups
      .map((group) => ({
        ...group,
        colors: group.colors.filter((color) => color.colour.toLowerCase().includes(term)),
      }))
      .filter((group) => group.colors.length > 0);
  }

  onCheckboxChange(color: Color): void {
    if (color.selected) {
      if (!this.listOfSelectedColors.includes(color.id)) this.listOfSelectedColors.push(color.id);
    } else {
      this.listOfSelectedColors = this.listOfSelectedColors.filter((id) => id !== color.id);
    }
  }
  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }

  updateParentGridColor(event: any, cellInfo: any) {
    const selectedColor = this.AllColoursDataSource.find(color => color.id === event.value);
    if (selectedColor) {
      // Update the color in the parent grid's data source
      const rowIndex = this.plotServiceColorsDataSources.findIndex(row => row.id === cellInfo.key);
      if (rowIndex > -1) {
        this.plotServiceColorsDataSources[rowIndex].colour_ID = selectedColor.id;
        this.plotServiceColorsDataSources[rowIndex].hexColor = selectedColor.rgb; // Assuming rgb contains the hex color
      }
    }
  }
}
