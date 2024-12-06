import { Component, Injector, OnDestroy, OnInit,ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import {  CustomerReportAppServiceProxy } from './customer-report.service';
import {  CustomerServiceProxy, GetSiteForViewDto, SiteServiceProxy } from '@shared/service-proxies/service-proxies';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { ExcelColumnSelectionModalComponent } from '@app/shared/common/excel-column-selection/excel-column-selection-modal';
import { DateTime } from 'luxon';

@Component({
    templateUrl: './customer-report.component.html',
    styleUrls: ['./customer-report.component.css'],
    providers: [ CustomerReportAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class CustomerReportPageComponent extends AppComponentBase implements OnInit, OnDestroy{
    @ViewChild('excelColumnSelectionModal', { static: true }) excelColumnSelectionModal: ExcelColumnSelectionModalComponent;
    
    dataTable:GetSiteForViewDto[] = [];
    isFilterPanelOpen = false;
    startfromDate: DateTime | null = undefined;
    startToDate: DateTime | null = undefined;
   completedfromDate: DateTime | null = undefined;
   completedToDate: DateTime | null = undefined;
    filteredData = this.dataTable; // assuming `dataTable` is your original data array
    constructor(injector: Injector,private _CustomerReportAppServiceProxy: CustomerReportAppServiceProxy
        ,private _SiteServiceProxy: SiteServiceProxy, private _CustomerServiceProxy :CustomerServiceProxy
        , private _fileDownloadService: FileDownloadService
    ) {
        super(injector);
        

    }
    ngOnInit(): void {
        
        this.GetCustomersData() ;
    }

   

toggleFilterPanel() {
  this.isFilterPanelOpen = !this.isFilterPanelOpen;
}

applyDateFilter() {  
  this.isFilterPanelOpen = false;
  this.GetCustomersData() ;
}
cancel(){
    this.startfromDate=undefined
    this.startToDate=undefined
    this.completedToDate=undefined
    this.completedfromDate=undefined
    this.isFilterPanelOpen = false;
    this.GetCustomersData() ;
}
    GetCustomersData() {
    
    this._SiteServiceProxy.getAll( undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined,  0, 
        this.startToDate,this.startfromDate,  this.completedToDate, this.completedfromDate,undefined,undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, undefined,
        undefined, undefined, undefined, undefined, 1100
    ).subscribe((result) => { 
this.dataTable=result.items;
     console.log(this.dataTable)
     console.log(result)

    });
}

    save(): void {
       
    }

    exportToExcel($event): void {
        
    }

    showExcelColumnsSelectionModal(): void {
        
    }
    close(): void {
       
    }
      
        
}



