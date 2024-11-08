import { Component, Injector, OnInit, OnDestroy } from "@angular/core";
import { MatDialogRef, MAT_DIALOG_DATA } from "@angular/material/dialog";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { takeUntil } from "rxjs/operators";
import { Subject } from "rxjs";
import {
  WidgetOutput,
  DashboardCustomizationServiceProxy,
} from "@shared/service-proxies/service-proxies";
// import { WidgetIds } from "./widgets-ids-enum";

@Component({
  selector: "app-add-widget-modal",
  templateUrl: "./add-house-modal.component.html",
  styleUrls: ["./add-house-modal.component.css"],
})
export class AddHouseModalComponent implements OnInit {
   

  constructor(
    
    injector: Injector, 
    private _dashboardCustomizationServiceProxy: DashboardCustomizationServiceProxy
  ) {}

  ngOnInit() {
    // this.addWidgetForm = this.fb.group({
    //   selectedWidget: ["", Validators.required],
    //   watchlistInput: [""],
    // });

    // this.addWidgetForm
    //   .get("selectedWidget")
    //   .valueChanges.pipe(takeUntil(this.destroyed$))
    //   .subscribe((selectedWidgetId) => {
    //     const watchlistControl = this.addWidgetForm.get("watchlistInput");
    //     selectedWidgetId === WidgetIds.Widgets_Tenant_MyWatchlist
    //       ? watchlistControl.setValidators([Validators.required])
    //       : watchlistControl.clearValidators();

    //     watchlistControl.updateValueAndValidity();
    //   });

    // this.loadWidgets();
  }

  // loadWidgets() {
  //   this._dashboardCustomizationServiceProxy
  //     .getAllAvailableWidgetDefinitionsForPage(
  //       this.data.dashboardName,
  //       this.data.application,
  //       this.data.pageId
  //     )
  //     .pipe(takeUntil(this.destroyed$))
  //     .subscribe((availableWidgets) => {
  //       const removedWidgets = [
  //         WidgetIds.Widgets_Tenant_ReversalPredections,
  //         WidgetIds.Widgets_Tenant_BestCurrentPostion,
  //         WidgetIds.Widgets_Tenant_Candlestick,
  //         WidgetIds.Widgets_Tenant_Period,
  //         WidgetIds.Widgets_Tenant_SymbolNote,
  //         WidgetIds.Widgets_Tenant_TopNotes,
  //         WidgetIds.Widgets_Tenant_AreaChart,
  //         WidgetIds.Widgets_Tenant_SalesSummary,
  //       ];

  //       this.widgets = availableWidgets.filter(
  //         (widget) =>
  //           !removedWidgets.includes((widget.id as unknown) as WidgetIds)
  //       );

  //       this.selectedWidgetId =
  //         this.widgets && this.widgets.length ? this.widgets[0].id : null;
  //     });
  // }

  onSubmit() {
    // if (this.addWidgetForm.valid) {
    //   this.saving = true;
    //   const widgetId = this.addWidgetForm.get("selectedWidget").value;
    //   const watchlistInput = this.addWidgetForm.get("watchlistInput").value;
    //   this.dialogRef.close({ widgetId, widgetName: watchlistInput });
    //   this.saving = false;
    //   this.addWidgetForm.reset();
    // }
  }

  close() {
    // this.dialogRef.close();
    // this.addWidgetForm.reset();
  }

 
}
