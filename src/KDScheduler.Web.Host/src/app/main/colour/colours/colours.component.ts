import { AppConsts } from '@shared/AppConsts';
import { Component, Injector, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ColoursServiceProxy, ColoursDto } from '@shared/service-proxies/service-proxies';
import { NotifyService } from 'abp-ng2-module';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { CreateOrEditColoursModalComponent } from './create-or-edit-colours-modal.component';

import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

import { HttpClient } from '@angular/common/http';
import { FileUpload } from 'primeng/fileupload';
import { finalize } from 'rxjs';

import { ExcelColumnSelectionModalComponent } from '@app/shared/common/excel-column-selection/excel-column-selection-modal';

@Component({
  styleUrls: ['./colours.component.css'],
  templateUrl: './colours.component.html',
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()],
})
export class ColoursComponent extends AppComponentBase {
  @ViewChild('createOrEditColoursModal', { static: true }) createOrEditColoursModal: CreateOrEditColoursModalComponent;
  @ViewChild('colorInput') colorInput: any; // Reference to the color input element
  selectedCard: HTMLElement | null = null; // Store the clicked color card
  isColorPickerVisible: boolean = false; // To track if the color picker modal is visible

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  @ViewChild('ExcelFileUpload', { static: false }) excelFileUpload: FileUpload;

  @ViewChild('excelColumnSelectionModal', { static: true })
  excelColumnSelectionModal: ExcelColumnSelectionModalComponent;

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  colourFilter = '';
  maxrgbFilter: number;
  maxrgbFilterEmpty: number;
  minrgbFilter: number;
  minrgbFilterEmpty: number;
  deletedFilter = -1;
  specialFilter = -1;
  last_updateFilter = '';

  uploadUrl: string;

  constructor(
    injector: Injector,
    private _coloursServiceProxy: ColoursServiceProxy,
    private _notifyService: NotifyService,
    private _tokenAuth: TokenAuthServiceProxy,
    private _activatedRoute: ActivatedRoute,
    private _fileDownloadService: FileDownloadService,
    private _dateTimeService: DateTimeService,
    private _httpClient: HttpClient,
  ) {
    super(injector);

    this.uploadUrl = AppConsts.remoteServiceBaseUrl + '/Colours/ImportFromExcel';
  }

  getColours(event?: LazyLoadEvent) {
    if (this.primengTableHelper.shouldResetPaging(event)) {
      this.paginator.changePage(0);
      if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
        return;
      }
    }

    this.primengTableHelper.showLoadingIndicator();

    this._coloursServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.colourFilter,
        this.maxrgbFilter == null ? this.maxrgbFilterEmpty : this.maxrgbFilter,
        this.minrgbFilter == null ? this.minrgbFilterEmpty : this.minrgbFilter,
        this.deletedFilter,
        this.specialFilter,
        this.last_updateFilter,
        this.primengTableHelper.getSorting(this.dataTable),
        this.primengTableHelper.getSkipCount(this.paginator, event),
        this.primengTableHelper.getMaxResultCount(this.paginator, event),
      )
      .subscribe((result) => {
        this.primengTableHelper.totalRecordsCount = result.totalCount;
        this.primengTableHelper.records = result.items;
        this.primengTableHelper.hideLoadingIndicator();
      });
  }

  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }

  createColours(): void {
    this.createOrEditColoursModal.show();
  }

  deleteColours(colours: ColoursDto): void {
    this.message.confirm('', this.l('AreYouSure'), (isConfirmed) => {
      if (isConfirmed) {
        this._coloursServiceProxy.delete(colours.id).subscribe(() => {
          this.reloadPage();
          this.notify.success(this.l('SuccessfullyDeleted'));
        });
      }
    });
  }

  exportToExcel($event): void {
    
  }
  save(): void {
       
  }

 

  close(): void {
     
  }
    
  uploadExcel(data: { files: File }): void {
    const formData: FormData = new FormData();
    const file = data.files[0];
    formData.append('file', file, file.name);

    this._httpClient
      .post<any>(this.uploadUrl, formData)
      .pipe(finalize(() => this.excelFileUpload.clear()))
      .subscribe((response) => {
        if (response.success) {
          this.notify.success(this.l('ImportColoursProcessStart'));
        } else if (response.error != null) {
          this.notify.error(this.l('ImportColoursUploadFailed'));
        }
      });
  }

  onUploadExcelError(): void {
    this.notify.error(this.l('ImportColoursUploadFailed'));
  }

  resetFilters(): void {
    this.filterText = '';
    this.maxidFilter = this.maxidFilterEmpty;
    this.minidFilter = this.maxidFilterEmpty;
    this.colourFilter = '';
    this.maxrgbFilter = this.maxrgbFilterEmpty;
    this.minrgbFilter = this.maxrgbFilterEmpty;
    this.deletedFilter = -1;
    this.specialFilter = -1;
    this.last_updateFilter = '';

    this.getColours();
  }

  showExcelColumnSelectionModal() {
    
    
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
}
