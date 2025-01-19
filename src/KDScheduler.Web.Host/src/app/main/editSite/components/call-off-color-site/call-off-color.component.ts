class Color extends ColoursDto {
  selected: boolean = false;
}

import { Component, EventEmitter, Input, OnChanges, OnInit, Output } from '@angular/core';
import { ColoursDto } from '@shared/service-proxies/service-proxies';
import { schedulerQueryService } from '@app/main/schedule/services/scheduler-query.service';

import { take } from 'rxjs';

@Component({
  selector: 'app-call-off-color-site',
  templateUrl: './call-off-color-site.component.html',
  styleUrls: ['./call-off-color-site.component.css'],
})
export class CallOffColorSiteComponent implements OnChanges, OnInit {
  @Input() isColorPopupVisible = false;
  @Input() currentColor = '';
  @Input() isPopupVisible: boolean;

  // @Output() onClosePopup = new EventEmitter<void>();
  @Output() onSelectedColor = new EventEmitter<number[]>();
  isShowCalloffColorsSitepopupVisible:boolean = true;
  @Output() onClosePopup = new EventEmitter<boolean>();

  colours: ColoursDto[] = [];
  listOfSelectedColors: number[] = [];
  standardColors: Color[] = [];
  specialColors: Color[] = [];
  colorGroups = [];
  filteredColorGroups = [];
  searchTerm: string = '';

  closeButtonOptions = {
    text: 'Close',
    stylingMode: 'outlined',
    type: 'danger',
    icon: 'close',
    onClick: () => this.closeColorPopup(),
  };

  saveButtonOptions = {
    icon: 'check',
    stylingMode: 'contained',
    text: 'Save',
    type: 'success',
    onClick: () => this.saveSelectedColors(),
  };

  constructor(private schedulerQueryService: schedulerQueryService) {

  }
  ngOnInit(): void {
    this.loadColors();
  }
  ngOnChanges(): void {
    this.loadColors();
  }

  private loadColors(): void {
    debugger;
    this.schedulerQueryService
      .getcolores()
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.colours = res;
          this.specialColors = this.mapColors(res.filter((x) => x.special));
          this.standardColors = this.mapColors(res.filter((x) => !x.special));
          this.colorGroups = [
            { title: 'Special Colours', colors: this.specialColors },
            { title: 'Standard Colours', colors: this.standardColors },
          ];
          this.filteredColorGroups = [...this.colorGroups];
          if (this.currentColor) {
            this.selectInitialColors();
          }
        },
      });
  }
  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClosePopup.emit(refreshData);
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

  saveSelectedColors(): void {
    this.onSelectedColor.emit(this.listOfSelectedColors);
    this.closeColorPopup();
  }

  closeColorPopup(): void {
    this.isColorPopupVisible = false;
    this.onClosePopup.emit();
  }

  getGradientColor(decimal: number): string {
    const B = Math.floor(decimal / (256 * 256));
    const G = Math.floor((decimal - B * 256 * 256) / 256);
    const R = decimal - B * 256 * 256 - G * 256;
    return `linear-gradient(45deg, rgb(${R}, ${G}, ${B}), rgb(${R}, ${G}, ${B}))`;
  }
}
