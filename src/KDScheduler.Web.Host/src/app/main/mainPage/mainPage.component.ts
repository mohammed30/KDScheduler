import { Component, Injector, ViewEncapsulation } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DashboardCustomizationConst } from '@app/shared/common/customizable-dashboard/DashboardCustomizationConsts';

@Component({
    templateUrl: './mainPage.component.html',
    styleUrls: ['./mainPage.component.less'],
    encapsulation: ViewEncapsulation.None,
})
export class MainPageComponent extends AppComponentBase {
    // dashboardName = DashboardCustomizationConst.dashboardNames.defaultTenantDashboard;

    constructor(injector: Injector) {
        super(injector);
    }
}
