import { Component, Injector, OnDestroy, OnInit,ViewChild  } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
import {  DefaultServicesAppServiceProxy } from './default-services.service';


@Component({
    templateUrl: './default-services.component.html',
    styleUrls: ['./default-services.component.css'],
    providers: [ DefaultServicesAppServiceProxy ],
    animations: [appModuleAnimation()],
})
export class DefaultServicesPageComponent extends AppComponentBase implements OnInit, OnDestroy{
    
    constructor(injector: Injector,private _DefaultServicesAppServiceProxy: DefaultServicesAppServiceProxy
    ) {
        super(injector);
        

    }
    ngOnInit(): void {
        
        
    }

    save(): void {
       
    }

   

    close(): void {
       
    }
      
        
}



