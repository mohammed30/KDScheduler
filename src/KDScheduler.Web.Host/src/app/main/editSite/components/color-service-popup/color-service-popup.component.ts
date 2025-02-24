class Color extends ColoursDto {
  selected: boolean = false;
}

import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ColoursDto } from '@shared/service-proxies/service-proxies';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';

import { take } from 'rxjs';
import { InputModalityDetector } from '@node_modules/@angular/cdk/a11y';
import { plotModel } from '../../models/calloff-model';
import { EditSiteAppServiceProxy } from '../../editSite.service';

@Component({
  selector: 'app-color-service-popup',
  templateUrl: './color-service-popup.component.html',
  styleUrls: ['./color-service-popup.component.css'],
})
export class colorServiceComponent implements OnChanges, OnInit {
  @Input() isPopupVisible: boolean;
  // @Input() isColorPopupVisible = false;
  @Input() currentColor = '';
  @Input() plotData:  plotModel;
  @Output() onSelectedColor = new EventEmitter<number[]>();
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
    // onClick: () => this.saveSelectedColors(),
  };
  AllColoursDataSource: any;
  showColorsPopup(){
    this.isShowCalloffColorsSitepopupVisible=true;
  }
  closeCalloffColors(){
this.isShowCalloffColorsSitepopupVisible=false
  }
  
  closePopup(refreshData: boolean): void {
    debugger
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }
  plotServiceColorsDataSources: any;

  constructor( private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,private schedulerQueryService: schedulerQueryService) {}
  ngOnInit(): void {
    debugger
    this.GetPlotColors(this.plotData.plotid);
    this.GetAllColours();
    this.loadAllColors()
  }

  ngOnChanges(): void {
    this.GetPlotColors(this.plotData.plotid);
  }
  getColorById(colorId: number): string {
    const color = this.colorLookupData.find(c => c.id === colorId);
    return color ? color.hexColor : '#CCCCCC'; // Default if not found
}

getColorNameById(colorId: number): string {
    const color = this.colorLookupData.find(c => c.id === colorId);
    return color ? color.colour_Name : 'Unknown'; // Default if not found
}

onColorChanged(event: any, data: any) {
  const selectedColor = this.AllColoursDataSource.find(c => c.id === event.value);
  if (selectedColor) {
    data.data.colour_ID = selectedColor.id;
  }
}
  GetPlotColors(plotid: string) {
    this._EditSiteAppServiceProxy.GetPlotColors(plotid).subscribe((data) => {
        const itemsArray = data.body.result;
        this.plotServiceColorsDataSources = itemsArray.map((item) => item.plotColours);
        this.colorLookupData = this.extractUniqueColors(this.plotServiceColorsDataSources);
        console.log('plotServiceColorsDataSources:', this.plotServiceColorsDataSources);
        console.log('colorLookupData:', this.colorLookupData);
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
                    console.log(this.AllColoursDataSource, "this.AllColoursDataSource");
                  
                },
            });
    }
  getColor(hexColor: string | undefined): string {
    if (!hexColor) return '#CCCCCC';
    return hexColor;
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
}
