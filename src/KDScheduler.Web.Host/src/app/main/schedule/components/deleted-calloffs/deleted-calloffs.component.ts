import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map, take } from 'rxjs';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import 'jspdf-autotable';
import { DxDataGridComponent, DxDataGridTypes } from 'devextreme-angular/ui/data-grid';
import DataSource from 'devextreme/data/data_source';
import { SnagPramaters } from '../../models/snag-Pramaters';
import { EditSiteAppServiceProxy } from '@app/main/editSite/editSite.service';
import { VCalloffServiceDeleted } from '../../models/vCall-off-plot-services-deleted';
import { getDeletedTasksModel } from '../../models/get-deleted-tasks-model';
import { schedulerCommandService } from '../../services/scheduler-command.service';
import { MessagesTypes } from '../../Enums/dev-extreeme-meesages';
import { CallOffType } from '../../Enums/call-off-type';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  @Output() closePopup = new EventEmitter<boolean>();
  @Input() getDeletedCallOffs: boolean = false;
  @Input() Snags: SnagPramaters | null;
  collapsed = false;
  plotServicesData: { [key: number]: VCalloffServiceDeleted[] } = {};
  pageSize: number = 10;
  showAuditLogPopup = false;
  calloffsDataSource: DataSource;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;
  isReinstateing: boolean = false;
  refreshParentComponent = false;

  constructor(
    private _schedulerQuery: schedulerQueryService,
    private _schedulerCommand: schedulerCommandService,
    private EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {}

  ngOnInit() {
    this.calloffsDataSource = new DataSource({
      paginate: true,
      key: 'callref',
      pageSize: this.pageSize,
      load: (loadOptions) => this.fetchData(loadOptions),
    });
  }

  getTitle(): string {
    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return 'Snag Deleted';
      }
      if (this.Snags.editSnags) {
        return 'Snag Edit';
      }
      if (this.Snags.showSnags) {
        return 'Show Snag';
      }
    }

    return this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs';
  }

  getTemplate(): string {
    if (this.Snags) {
      if (this.Snags.deleteSnags) {
        return 'Snag Deleted';
      }
      if (this.Snags.editSnags) {
        return 'snagEditTemplate';
      }
      if (this.Snags.showSnags) {
        return 'Show Snag';
      }
    }

    return 'deletedTemplate';
  }

  fetchData(loadOptions: any) {
    const pageSize = loadOptions.take || this.pageSize;
    const sort = loadOptions.sort ? JSON.stringify(loadOptions.sort) : null;
    const filter = loadOptions.filter ? JSON.stringify(loadOptions.filter) : null;
    const pageIndex = loadOptions.skip ? Math.floor(loadOptions.skip / loadOptions.take) + 1 : 1;

    return this.Snags
      ? this.EditSiteAppServiceProxy.GetCallOffDelete
      : this._schedulerQuery
          .getDeletedCalloffs(this.getDeletedCallOffs, pageIndex, pageSize, sort, filter)
          .pipe(
            map((response) => ({
              data: response.data,
              totalCount: response.totalCount,
            })),
          )
          .toPromise();
  }

  onRowExpanding(e: any) {
    const callRef = e.key;
    if (this.plotServicesData[callRef]) return;

    this._schedulerQuery
      .getServicesDeleted(callRef)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          this.plotServicesData[callRef] = res;
        },
        error: (err) => {
          console.log(err);
        },
      });
  }

  onReinstateClick(event: any): void {
    this.isReinstateing = true; // Show loader

    const data = event as getDeletedTasksModel;
    const serviceDeletedIds = this.plotServicesData[data.callref].map((x) => x.id);

    this._schedulerCommand
      .reinstateCallOff(data.callref, data.siteId, serviceDeletedIds)
      .pipe(take(1))
      .subscribe({
        next: () => {
          this.isReinstateing = false;
          this._schedulerCommand.showMessageInPopup(
            `Call Off ${data.callref} Reinstated Successfully`,
            MessagesTypes.success,
          );

          this.calloffsDataSource = new DataSource({
            paginate: true,
            key: 'callref',
            pageSize: this.pageSize,
            load: (loadOptions) => this.fetchData(loadOptions),
          });
          this.refreshParentComponent = true;
        },
        error: (err) => {
          this.isReinstateing = false;
          console.error(err);
          this._schedulerCommand.showMessageInPopup(
            `This error ${err.message} occurred when reinstating Call Off ${data.callref}`,
            MessagesTypes.error,
          );
        },
      });
  }

  openAuditLogPopup(callRef: number): void {
    this.selectedCallRef = callRef;
    this.showAuditLogPopup = true;
  }

  closeAuditLogPopup(): void {
    this.showAuditLogPopup = false;
    this.selectedCallRef = null;
  }

  onClosePopup() {
    this.closePopup.emit(this.refreshParentComponent);
    this.isPopupVisible = false;
  }

  onExporting(event: DxDataGridTypes.ExportingEvent): void {
    event.cancel = true;
    if (event.format === 'xlsx') this.exportToExcel();
    else if (event.format === 'pdf') this.exportToPdfInNewTab();
  }

  private exportToExcel(): void {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet(this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs');

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      autoFilterEnabled: true,
    }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
        const fileName = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} - ${DateTime.now().toISODate()}.xlsx`;
        saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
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
      const newTab = window.open(pdfURL, '_blank');
      if (newTab) {
        newTab.document.title = `${this.getDeletedCallOffs ? 'Deleted Call Offs' : 'In Office Call Offs'} (Selected).pdf`;
      }
    });
  }
}
