import { Component, Injector,Output,ViewChild,EventEmitter,NgModule, ChangeDetectionStrategy } from "@angular/core";
import { ModalDirective } from 'ngx-bootstrap/modal';
import { AppComponentBase } from '@shared/common/app-component-base';
import { DashboardCustomizationServiceProxy, WidgetOutput } from '@shared/service-proxies/service-proxies';
import { DashboardCustomizationConst } from "@app/shared/common/customizable-dashboard/DashboardCustomizationConsts";
import { FormsModule } from '@angular/forms';
import { MatDialogModule } from "@angular/material/dialog";
import { MatButtonModule } from "@angular/material/button";
@Component({
  selector: "app-add-houseUnderCustomer-modal",
  templateUrl: "./add-houseUnderCustomer-modal.component.html",
  styleUrls: ["./add-houseUnderCustomer-modal.component.css"],
})
export class AddHouseUnderCustomerModalComponent extends AppComponentBase {
  @Output() onClose = new EventEmitter();
  @ViewChild('addHouseUnderCustomerModal', { static: true }) modal2: ModalDirective;
 selectedHouse = {
    name: 'Type A',
    services: [
      { name: 'External Frames', length: 51, unitApp: 0.37, unitSell: 0.0, appPrice: 18.87, sell: 0.0, measure: false },
      { name: 'Internal Frames', length: 51, unitApp: 0.16, unitSell: 0.0, appPrice: 8.16, sell: 0.0, measure: false },
      { name: 'Sanitary', length: 38, unitApp: 0.21, unitSell: 0.0, appPrice: 7.98, sell: 0.0, measure: false },
      { name: 'Part-L Skirtings', length: 96, unitApp: 0.15, unitSell: 0.0, appPrice: 14.4, sell: 0.0, measure: false },
      { name: 'Door Canopies', length: 5, unitApp: 0.37, unitSell: 0.0, appPrice: 1.85, sell: 0.0, measure: false },
      { name: 'Tiled - Vinyl Floors', length: 36, unitApp: 0.21, unitSell: 0.0, appPrice: 7.56, sell: 0.0, measure: false }
    ]
  };
  // Static data for `houseList`
  houseList = [
    { name: 'Type A' },
    { name: 'B' },
    { name: 'C' },
    { name: 'D' },
    { name: 'E' },
    { name: 'Sample House' }
  ];
  saving = false;

  constructor(injector: Injector,
      ) {
      super(injector);
  }

  close(): void {
      this.onClose.emit();
      this.hide();
  }

  save(): void {
      // this.onClose.emit(this.selectedWidgetId);
      this.hide();
  }

  show(): void {
    //   this._dashboardCustomizationServiceProxy.getAllAvailableWidgetDefinitionsForPage(dashboardName, DashboardCustomizationConst.Applications.Angular, pageId)
    //       .subscribe(availableWidgets => {
    //           this.widgets = availableWidgets;
    //           if (this.widgets && this.widgets.length) {
    //               this.selectedWidgetId = this.widgets[0].id;
    //           } else {
    //               this.selectedWidgetId = null;
    //           }
              this.modal2.show();
        //   });
  }

  hide(): void {
      this.modal2.hide();
  }
}
