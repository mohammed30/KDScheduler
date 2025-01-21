import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map, firstValueFrom, take } from 'rxjs';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import 'jspdf-autotable';

import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';

import { EditSiteAppServiceProxy } from '@app/main/editSite/editSite.service';
import { SnagPramaters } from '../../models/snag-Pramaters';
import { CallOffStatus } from '@app/main/schedule/Enums/call-off-status';
import { calloffUpdateModel } from '../../models/calloff-model';
import { VCalloffServiceDeleted } from '@app/main/schedule/models/vCall-off-plot-services-deleted';

import { schedulerCommandService } from '@app/main/schedule/services/scheduler-command.service';
import { MessagesTypes } from '@app/main/schedule/Enums/dev-extreeme-meesages';
import { getDeletedTasksModel } from '../../models/get-deleted-tasks-model';

@Component({
  selector: 'app-edit-snag',
  templateUrl: './edit-snag.component.html',
  styleUrls: ['./edit-snag.component.css'],
})
export class EditSnagComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;       // For the host to show/hide
  @Output() onClose = new EventEmitter<boolean>();
  @Input() Snags: SnagPramaters | null;          // Contains siteId, editSnags, deleteSnags, etc.
  @Input() callOffData: calloffUpdateModel;      // Possibly used for editing a single call off

  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  isEditSnagPopupVisible: boolean = true;        // Controls the <dx-popup> visibility
  isEditSnagPopup: boolean = false;             // Another boolean for an internal popup?
  pageSize: number = 10;
  collapsed = false;
  showAuditLogPopup = false;
  selectedCallRef: number | null = null;

  // If you need to store or map data about plot services
  plotServicesData: { [key: number]: VCalloffServiceDeleted[] } = {};

  // DevExtreme DataSource that the template references
  calloffsDataSource: DataSource;
   
  refreshParentComponent = false;
  isReinstateing: boolean = false;

  constructor(
    private editSiteAppServiceProxy: EditSiteAppServiceProxy,
    private _schedulerCommand: schedulerCommandService,
  ) {}

  ngOnInit(): void {
    // Build the DataSource with a store: new CustomStore(...)
    this.calloffsDataSource = new DataSource({
      store: new CustomStore({
        key: 'callref',
        load: (loadOptions) => this.fetchData(loadOptions),
      }),
      paginate: true,
      pageSize: this.pageSize,
    });
  }

  /**
   * Decide which service to call (GetCallOffDelete vs. GetCallOffEdit)
   * based on this.Snags?.deleteSnags, this.Snags?.editSnags, etc.
   */
  async fetchData(loadOptions: any): Promise<any> {
    if (!this.Snags?.siteId) {
      // If no siteId, return empty
      return { data: [], totalCount: 0 };
    }

    try {
      if (this.Snags.deleteSnags) {
        // Call "GetCallOffDelete"
        const response = await firstValueFrom(
          this.editSiteAppServiceProxy.GetCallOffDelete(this.Snags.siteId)
            .pipe(
              map((r) => {
                // Flatten data
                const itemsArray = r.body.result.items || [];
                // "itemsArray.map(...)" if needed
                return {
                  data: itemsArray.map((item) => item.calloff),
                  totalCount: itemsArray.length,
                };
              })
            )
        );
        return response;
      } else if (this.Snags.editSnags) {
        // Call "GetCallOffEdit"
        const response = await firstValueFrom(
          this.editSiteAppServiceProxy.GetCallOffEdit(this.Snags.siteId)
            .pipe(
              map((r) => {
                const itemsArray = r.body.result.items || [];
                return {
                  data: itemsArray.map((item) => item.calloff),
                  totalCount: itemsArray.length,
                };
              })
            )
        );
        return response;
      } else {
        // If neither .deleteSnags nor .editSnags, return empty
        return { data: [], totalCount: 0 };
      }
    } catch (error) {
      console.error(error);
      return { data: [], totalCount: 0 };
    }
  }

  // Decide the <dx-popup> title
  getTitle(): string {
    if (this.Snags?.deleteSnags) {
      return 'Delete Snag';
    }
    if (this.Snags?.editSnags) {
      return 'Edit Snag';
    }
    return 'Snag Management';
  }

  showEditPopup(): void {
    this.isEditSnagPopup = true; 
  }

  closePopup(refreshData: boolean): void {
    this.isPopupVisible = false;
    this.onClose.emit(refreshData);
  }

  onCloseEditSnagPopup(): void {
    this.isEditSnagPopup = false;
  }

  onReinstate(callref: number): void {
    console.log('Reinstating call off:', callref);
    // Example logic: you might want to do a service call here
  }

  /** For example, if you're reinstating from "deleted" */
  onReinstateClick(event: any): void {
    debugger
    this.isReinstateing = true;
    const data = event as getDeletedTasksModel;

    // If you have a map of plotServices by callref
    const serviceDeletedIds = this.plotServicesData[data.callref]?.map((x) => x.id) || [];

    this._schedulerCommand
      .reinstateCallOff(data.callref,data.siteid, serviceDeletedIds)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.isReinstateing = false;
          this._schedulerCommand.showMessageInPopup(
            `Call Off ${data.callref} Reinstated Successfully`,
            MessagesTypes.success
          );
          // Re-load data
          this.calloffsDataSource.reload();
          this.refreshParentComponent = true;
        },
        error: (err) => {
          this.isReinstateing = false;
          console.error(err);
          this._schedulerCommand.showMessageInPopup(
            `Error ${err.message} occurred when reinstating Call Off ${data.callref}`,
            MessagesTypes.error
          );
        },
      });
  }

  /** DevExtreme event: expand first row, etc. */
  contentReady = (e: DxDataGridTypes.ContentReadyEvent) => {
    if (!this.collapsed) {
      this.collapsed = true;
      e.component.expandRow(['EnviroCare']);
    }
  };

  // Example status mapping
  getStatuses(stause: number): string {
    switch (stause) {
      case 0:
      case 4:
        return 'DELETED';
      case 6:
        return 'ASSIGNED';
      case 9:
        return 'PART COMPLETE';
      case 10:
        return 'COMPLETE';
      default:
        return stause.toString();
    }
  }

  // Example type mapping
  getTypes(type: number): string {
    switch (type) {
      case 0: return 'Call Off';
      case 1: return 'Snag';
      case 2: return 'Site Visit';
      case 3: return 'Extra';
      case 4: return 'Snag + Extra';
      case 5: return 'Meeting';
      case 6: return 'In Office';
      case 7: return 'Sick & Holiday';
      case 9: return 'Snag Call Off';
      case 10: return 'UnAvailable';
      default:
        return type.toString();
    }
  }

  openAuditLogPopup(callRef: number): void {
    this.selectedCallRef = callRef;
    this.showAuditLogPopup = true;
  }

  // Example: close the audit log
  // closeAuditLogPopup(): void {
  //   this.showAuditLogPopup = false;
  //   this.selectedCallRef = null;
  // }

  // DevExtreme dataGrid exporting
  onExporting(event: DxDataGridTypes.ExportingEvent): void {
    event.cancel = true;
    if (event.format === 'xlsx') {
      this.exportToExcel();
    } else if (event.format === 'pdf') {
      this.exportToPdfInNewTab();
    }
  }

  private exportToExcel(): void {
    const workbook = new Workbook();
    exportDataGrid({
      component: this.dataGrid.instance,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        // Use 'file-saver' to save
        // saveAs(new Blob([buffer], { type: 'application/octet-stream' }), 'CallOffs.xlsx');
      });
    });
  }

  private exportToPdfInNewTab(): void {
    const doc = new jsPDF({ orientation: 'landscape' });
    exportDataGridToPdf({
      indent: 5,
      jsPDFDocument: doc,
      component: this.dataGrid.instance,
    }).then(() => {
      const pdfData = doc.output('blob');
      const pdfURL = URL.createObjectURL(pdfData);
      window.open(pdfURL, '_blank');
    });
  }
}
