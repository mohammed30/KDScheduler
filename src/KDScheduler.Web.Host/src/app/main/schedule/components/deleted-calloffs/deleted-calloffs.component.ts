import { Component, OnInit, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { map } from 'rxjs';
import { DataSourceforGrid } from '../../models/get-deleted-tasks-model';
import { schedulerQueryService } from '../../services/scheduler-query.service';
import jsPDF from 'jspdf';
import { Workbook } from 'exceljs';
import * as saveAs from 'file-saver';
import { DateTime } from 'luxon';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { exportDataGrid as exportDataGridToPdf } from 'devextreme/pdf_exporter';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'app-deleted-calloffs',
  templateUrl: './deleted-calloffs.component.html',
  styleUrls: ['./deleted-calloffs.component.css'],
})
export class DeletedCalloffsComponent implements OnInit {
  @Input() isPopupVisible: boolean = false;
  @Input() getDeletedCallOffs: boolean = false;
  @Output() closePopup = new EventEmitter();
  calloffsDataSource: DataSourceforGrid;

  pageIndex: number = 1;
  pageSize: number = 10;
  isLoading: boolean = false;
  selectedOrder = 'callref';
  showAuditLogPopup = false;
  selectedCallRef: number | null = null;
  @ViewChild(DxDataGridComponent, { static: false }) dataGrid: DxDataGridComponent;

  constructor(private callOffService: schedulerQueryService) {}

  ngOnInit() {
    this.calloffsDataSource = new DataSourceforGrid();
    this.calloffsDataSource.key = 'callref';
    this.calloffsDataSource.load = (loadOptions: any) => this.fetchData(loadOptions);
  }

  fetchData(loadOptions: any): Promise<any> {
    if (loadOptions.isLoadingAll) {
      return this.callOffService
        .getDeletedCalloffs(this.getDeletedCallOffs, 1, 0) // Page 1, 0 means fetch all
        .pipe(
          map((response) => ({
            data: response.data,
            totalCount: response.totalCount,
          })),
        )
        .toPromise();
    }

    const pageIndex = Math.floor(loadOptions.skip / this.pageSize) + 1;
    const pageSize = loadOptions.take;

    return this.callOffService
      .getDeletedCalloffs(this.getDeletedCallOffs, pageIndex, pageSize)
      .pipe(
        map((response) => ({
          data: response.data,
          totalCount: response.totalCount,
        })),
      )
      .toPromise();
  }

  onReinstate(callref: number) {
    console.log('Reinstating call off:', callref);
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
    this.closePopup.emit();
    this.isPopupVisible = false;
  }
  loadingExcel = false;
  loadingPDF = false;

  async exportToPDF(): Promise<void> {
    this.loadingPDF = true;
    const doc = new jsPDF({ format: 'a4' });
    const margin = 10;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;

    const addPageBorder = () => {
      doc.rect(margin, margin, pageWidth - margin * 2, pageHeight - margin * 2);
    };

    const addCenteredHeader = () => {
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text(
        this.getDeletedCallOffs ? 'Deleted Call-Offs' : 'In Office Deleted Call-Offs',
        pageWidth / 2,
        margin + 5,
        { align: 'center' },
      );
    };

    const addFooter = (totalPages: number) => {
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(10);
        doc.text(`Page ${i} of ${totalPages}`, pageWidth / 2, pageHeight - margin + 5, { align: 'center' });
      }
    };

    const drawCalloffDetails = (calloff: any, yPosition: number): number => {
      const details = [
        `Type: ${calloff.typeid || 'N/A'}`,
        `Created By: ${calloff.createdBy || 'N/A'}`,
        `Date Scheduled: ${calloff.datescheduled || 'N/A'}`,
        `Notes: ${calloff.notes || 'N/A'}`,
      ];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(12);

      details.forEach((detail) => {
        const textLines = doc.splitTextToSize(detail, pageWidth - margin * 2);
        if (yPosition + textLines.length * 10 > pageHeight - margin - 20) {
          doc.addPage();
          yPosition = margin + 10;
        }
        doc.text(textLines, margin + 10, yPosition);
        yPosition += textLines.length * 10 + 5;
      });

      return yPosition;
    };

    try {
      const response = await this.fetchData({ isLoadingAll: true, skip: 0, take: 0 });
      const calloffsData = response.data;

      let yPosition = margin + 20;
      let isFirstPage = true;

      calloffsData.forEach((calloff) => {
        if (isFirstPage) {
          addCenteredHeader();
          isFirstPage = false;
        }

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.text(`Call Ref: ${calloff.callref}`, margin + 5, yPosition);
        yPosition += 15;

        yPosition = drawCalloffDetails(calloff, yPosition);
      });

      addPageBorder();
      addFooter((doc as any).internal.getNumberOfPages());

      const pdfData = doc.output('blob');
      const pdfURL = URL.createObjectURL(pdfData);
      const newTab = window.open(pdfURL, '_blank');
      if (newTab) {
        newTab.document.title = this.getDeletedCallOffs
          ? 'Deleted Call-Offs Report'
          : 'In Office Deleted Call-Offs Report';
      }
    } catch (error) {
      console.error('Error exporting to PDF:', error);
    } finally {
      this.loadingPDF = false;
    }
  }

  exportToExcel(): void {
    const workbook = new Workbook();
    const fileName = `${this.getDeletedCallOffs ? 'Deleted Call-Offs' : 'In Office Deleted Call-Offs'}`;
    const worksheet = workbook.addWorksheet(`${fileName}`);

    const exportDetailData = (data: any, worksheet: any) => {
      data.forEach((calloff, index) => {
        const startRow = index * 6 + 1; // Leave space between records

        worksheet.getCell(`A${startRow}`).value = `Call Ref: ${calloff.callref}`;
        worksheet.getCell(`A${startRow}`).font = { bold: true };

        const details = [
          `Type: ${calloff.typeid || 'N/A'}`,
          `Created By: ${calloff.createdBy || 'N/A'}`,
          `Date Scheduled: ${calloff.datescheduled || 'N/A'}`,
          `Notes: ${calloff.notes || 'N/A'}`,
        ];

        details.forEach((detail, idx) => {
          worksheet.getCell(`A${startRow + idx + 1}`).value = detail;
        });
      });
    };

    exportDataGrid({
      component: this.dataGrid.instance,
      worksheet,
      customizeCell: (options) => {
        options.excelCell.font = { name: 'Arial', size: 12 };
        options.excelCell.alignment = { horizontal: 'left' };
      },
    }).then(() => {
      this.fetchData({ isLoadingAll: true, skip: 0, take: 0 }).then((response) => {
        exportDetailData(response.data, worksheet);

        workbook.xlsx.writeBuffer().then((buffer: BlobPart) => {
          saveAs(
            new Blob([buffer], { type: 'application/octet-stream' }),
            `${fileName} - ${DateTime.now().toISODate()}.xlsx`,
          );
        });
      });
    });
  }
}
