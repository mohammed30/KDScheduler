class Color extends ColoursDto {
  selected: boolean = false;
}

import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { ColoursDto } from '@shared/service-proxies/service-proxies';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import { take } from 'rxjs';

@Component({
  selector: 'app-call-off-color',
  templateUrl: './call-off-color.component.html',
  styleUrls: ['./call-off-color.component.css'],
})
export class CallOffColorComponent implements OnInit, OnChanges {
  @Input() isColorPopupVisible = false;
  @Input() currentColor = '';
  @Output() onClosePopup = new EventEmitter<void>();
  @Output() onSelectedColor = new EventEmitter<number[]>();

  colours: ColoursDto[] = [];
  listOfSelectedColors: number[] = [];

  standardColors: Color[] = [];
  specialColors: Color[] = [];
  colorGroups = [];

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

  constructor(private schedulerQueryService: schedulerQueryService) {}

  ngOnChanges(): void {
    if (this.currentColor) {
      this.selectInitialColors();
    }
  }

  ngOnInit(): void {
    this.loadColors();
    if (this.currentColor) {
      this.selectInitialColors();
    }
  }

  private loadColors(): void {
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
    const colorList = this.currentColor.split(',').map((color) => color.trim());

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
      this.selectColor(colors, color);
      return true;
    }
    return false;
  }

  private selectColor(colors: Color[], selectedColor: Color): void {
    colors.forEach((color) => (color.selected = false));
    selectedColor.selected = true;
  }

  onCheckboxChange(color: Color): void {
    if (color.selected) {
      this.addColorToSelection(color.id);
    } else {
      this.removeColorFromSelection(color.id);
    }
  }

  private addColorToSelection(colorId: number): void {
    if (!this.listOfSelectedColors.includes(colorId)) {
      this.listOfSelectedColors.push(colorId);
    }
  }

  private removeColorFromSelection(colorId: number): void {
    this.listOfSelectedColors = this.listOfSelectedColors.filter((id) => id !== colorId);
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
