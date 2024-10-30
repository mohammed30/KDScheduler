import { Component, Injector } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { appModuleAnimation } from '@shared/animations/routerTransition';
@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.css'],
    animations: [appModuleAnimation()],
})
export class MainPageComponent extends AppComponentBase {
    // dashboardName = DashboardCustomizationConst.dashboardNames.defaultTenantDashboard;

    constructor(injector: Injector) {
        super(injector);
    }
}


