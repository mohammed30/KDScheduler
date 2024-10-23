import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";
import { NgxChartsModule } from "@swimlane/ngx-charts";
import {
  DxSwitchModule,
  DxToolbarModule,
  DxButtonGroupModule,
  DxTextBoxModule,
  DxSelectBoxModule,
  DxListModule,
  DxTemplateModule,
  DxCircularGaugeModule,
  DxSparklineModule,
  DxDataGridModule,
  DxRangeSelectorModule,
  DxBulletModule,
  DxChartModule,
  DxButtonModule,
  DxLookupModule,
  DxDrawerModule,
  DxBarGaugeModule,
  DxSchedulerModule
} from "devextreme-angular";

const modules = [
  DxDrawerModule,
  DxSwitchModule,
  DxToolbarModule,
  NgxChartsModule,
  DxButtonGroupModule,
  DxTextBoxModule,
  DxSelectBoxModule,
  DxListModule,
  DxTemplateModule,
  DxCircularGaugeModule,
  DxSparklineModule,
  DxDataGridModule,
  DxRangeSelectorModule,
  DxTemplateModule,
  DxBulletModule,
  DxChartModule,
  DxBarGaugeModule,
  DxButtonModule,
  DxLookupModule,
  DxSchedulerModule
];
@NgModule({
  imports: [...modules],
  exports: [...modules],
})
export class DevExtreemModule {}
