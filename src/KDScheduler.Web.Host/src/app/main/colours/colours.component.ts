import { Component, Injector, OnDestroy, OnInit,ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import {  ColoursAppServiceProxy } from './colours.service';

@Component({
    templateUrl: './colours.component.html',
    styleUrls: ['./colours.component.css'],
    providers: [ ColoursAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class ColoursPageComponent extends AppComponentBase implements OnInit, OnDestroy{
    @ViewChild('colorInput') colorInput: any; // Reference to the color input element
  selectedCard: HTMLElement | null = null; // Store the clicked color card
  isColorPickerVisible: boolean = false; // To track if the color picker modal is visible

    constructor(injector: Injector,private _ColoursAppServiceProxy: ColoursAppServiceProxy
    ) {
        super(injector);
    }
    
    ngOnInit(): void {
        
        
    }
   
    basicColors: string[] = [
      
      '#ff0000', '#ff9900', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#9900ff', '#ff00ff',
      '#800000', '#ff6600', '#808000', '#008000', '#008080', '#000080', '#800080', '#808080',
      '#ffcccc', '#ffcc99', '#ffffcc', '#ccffcc', '#ccffff', '#ccccff', '#ffccff', '#ffffff',
      '#cc0000', '#ff6600', '#cccc00', '#00cc00', '#00cccc', '#0000cc', '#6600cc', '#cc00cc',
      '#990000', '#cc6600', '#999900', '#009900', '#009999', '#000099', '#660099', '#990099',
      '#660000', '#993300', '#666600', '#006600', '#006666', '#000066', '#330066', '#660066',
      '#330000', '#663300', '#333300', '#003300', '#003333', '#000033', '#330033', '#333333',
    ];
    customColors: string[] = [
     
    ];
  customizeSelectedColor:string |null='#000000';
    selectedColor: string | null = null;
    showColorPickerOverlay = false;
    selectColor(color: string) {
      this.selectedColor = color;
      this.customizeSelectedColor=color;
      console.log(this.customizeSelectedColor)
    }
  
   
    openColorPicker() {
      this.showColorPickerOverlay = true;     
      
    }
   
    closeColorPicker() {
      this.showColorPickerOverlay = false;
    }
    UpdateCustomizeList() {
      this.customColors.push(this.customizeSelectedColor);
      this.showColorPickerOverlay = false;
    } 
    
    stopClick(event: MouseEvent): void {
      event.stopPropagation();  
  }
  openColorPickerCustomize(event: MouseEvent): void {
        this.selectedCard = event.target as HTMLElement;  
        this.selectedColor = this.selectedCard.style.background || '#000000'; 
        this.isColorPickerVisible = true;  
      }
    
      onColorChange(event: any): void {
        this.selectedColor = event.target.value; 
      }
    
      applyColor(): void {
        if (this.selectedCard) {
          this.selectedCard.style.background = this.selectedColor; 
        }
        this.closeModal(); 
      }
    
       closeModal(): void {
        this.isColorPickerVisible = false; 
      }
      addCustomColor(color: string) {
        this.customizeSelectedColor= color;
        
      }
    save(): void {
       
    }

   

    close(): void {
       
    }
      
        
}



