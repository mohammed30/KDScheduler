import { AppConsts } from '@shared/AppConsts';
import { Component, Injector, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SiteServiceProxy, SiteDto } from '@shared/service-proxies/service-proxies';
import { NotifyService } from 'abp-ng2-module';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { CreateOrEditSiteModalComponent } from './create-or-edit-site-modal.component';

import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

import { ExcelColumnSelectionModalComponent } from '@app/shared/common/excel-column-selection/excel-column-selection-modal';

@Component({
  templateUrl: './site.component.html',
  styleUrls: ['./customer-report.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()],
})
export class SiteComponent extends AppComponentBase {
  @ViewChild('createOrEditSiteModal', { static: true }) createOrEditSiteModal: CreateOrEditSiteModalComponent;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  @ViewChild('excelColumnSelectionModal', { static: true })
  excelColumnSelectionModal: ExcelColumnSelectionModalComponent;

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  maxcustomeridFilter: number;
  maxcustomeridFilterEmpty: number;
  mincustomeridFilter: number;
  mincustomeridFilterEmpty: number;
  companyFilter = '';
  site_nameFilter = '';
  site_address_1Filter = '';
  site_address_2Filter = '';
  site_address_3Filter = '';
  site_address_4Filter = '';
  site_address_5Filter = '';
  maxsite_statusFilter: number;
  maxsite_statusFilterEmpty: number;
  minsite_statusFilter: number;
  minsite_statusFilterEmpty: number;
  purchase_orderFilter = '';
  payment_termsFilter = '';
  notes_siteFilter = '';
  notes_internalFilter = '';
  maxcalloff_noticeFilter: number;
  maxcalloff_noticeFilterEmpty: number;
  mincalloff_noticeFilter: number;
  mincalloff_noticeFilterEmpty: number;
  deletedFilter = -1;
  maxdate_startFilter: DateTime;
  mindate_startFilter: DateTime;
  maxdate_completeFilter: DateTime;
  mindate_completeFilter: DateTime;
  maxstatusFilter: number;
  maxstatusFilterEmpty: number;
  minstatusFilter: number;
  minstatusFilterEmpty: number;
  maxcompleteFilter: number;
  maxcompleteFilterEmpty: number;
  mincompleteFilter: number;
  mincompleteFilterEmpty: number;
  createdbyFilter = '';
  maxcreateddateFilter: DateTime;
  mincreateddateFilter: DateTime;
  disable_noFilter = -1;
  maxvalidation1Filter: number;
  maxvalidation1FilterEmpty: number;
  minvalidation1Filter: number;
  minvalidation1FilterEmpty: number;
  maxvalidation2Filter: number;
  maxvalidation2FilterEmpty: number;
  minvalidation2Filter: number;
  minvalidation2FilterEmpty: number;
  maxvalidation3Filter: number;
  maxvalidation3FilterEmpty: number;
  minvalidation3Filter: number;
  minvalidation3FilterEmpty: number;
  maxvalidation4Filter: number;
  maxvalidation4FilterEmpty: number;
  minvalidation4Filter: number;
  minvalidation4FilterEmpty: number;
  notes_preplasterFilter = '';
  notes_ext_framesFilter = '';
  notes_int_framesFilter = '';
  notes_SanitaryFilter = '';
  notes_part_skitingFilter = '';
  maxqslimitFilter: number;
  maxqslimitFilterEmpty: number;
  minqslimitFilter: number;
  minqslimitFilterEmpty: number;
  complete_OverideFilter = -1;

  constructor(
    injector: Injector,
    private _siteServiceProxy: SiteServiceProxy,
    private _notifyService: NotifyService,
    private _tokenAuth: TokenAuthServiceProxy,
    private _activatedRoute: ActivatedRoute,
    private _fileDownloadService: FileDownloadService,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }

  getSite(event?: LazyLoadEvent) {
    if (this.primengTableHelper.shouldResetPaging(event)) {
      this.paginator.changePage(0);
      if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
        return;
      }
    }

    this.primengTableHelper.showLoadingIndicator();

    this._siteServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.maxcustomeridFilter == null ? this.maxcustomeridFilterEmpty : this.maxcustomeridFilter,
        this.mincustomeridFilter == null ? this.mincustomeridFilterEmpty : this.mincustomeridFilter,
        this.companyFilter,
        this.site_nameFilter,
        this.site_address_1Filter,
        this.site_address_2Filter,
        this.site_address_3Filter,
        this.site_address_4Filter,
        this.site_address_5Filter,
        this.maxsite_statusFilter == null ? this.maxsite_statusFilterEmpty : this.maxsite_statusFilter,
        this.minsite_statusFilter == null ? this.minsite_statusFilterEmpty : this.minsite_statusFilter,
        this.purchase_orderFilter,
        this.payment_termsFilter,
        this.notes_siteFilter,
        this.notes_internalFilter,
        this.maxcalloff_noticeFilter == null ? this.maxcalloff_noticeFilterEmpty : this.maxcalloff_noticeFilter,
        this.mincalloff_noticeFilter == null ? this.mincalloff_noticeFilterEmpty : this.mincalloff_noticeFilter,
        this.deletedFilter,
        this.maxdate_startFilter === undefined || this.maxdate_startFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxdate_startFilter),
        this.mindate_startFilter === undefined || this.mindate_startFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mindate_startFilter),
        this.maxdate_completeFilter === undefined || this.maxdate_completeFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxdate_completeFilter),
        this.mindate_completeFilter === undefined || this.mindate_completeFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mindate_completeFilter),
        this.maxstatusFilter == null ? this.maxstatusFilterEmpty : this.maxstatusFilter,
        this.minstatusFilter == null ? this.minstatusFilterEmpty : this.minstatusFilter,
        this.maxcompleteFilter == null ? this.maxcompleteFilterEmpty : this.maxcompleteFilter,
        this.mincompleteFilter == null ? this.mincompleteFilterEmpty : this.mincompleteFilter,
        this.createdbyFilter,
        this.maxcreateddateFilter === undefined || this.maxcreateddateFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxcreateddateFilter),
        this.mincreateddateFilter === undefined || this.mincreateddateFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mincreateddateFilter),
        this.disable_noFilter,
        this.maxvalidation1Filter == null ? this.maxvalidation1FilterEmpty : this.maxvalidation1Filter,
        this.minvalidation1Filter == null ? this.minvalidation1FilterEmpty : this.minvalidation1Filter,
        this.maxvalidation2Filter == null ? this.maxvalidation2FilterEmpty : this.maxvalidation2Filter,
        this.minvalidation2Filter == null ? this.minvalidation2FilterEmpty : this.minvalidation2Filter,
        this.maxvalidation3Filter == null ? this.maxvalidation3FilterEmpty : this.maxvalidation3Filter,
        this.minvalidation3Filter == null ? this.minvalidation3FilterEmpty : this.minvalidation3Filter,
        this.maxvalidation4Filter == null ? this.maxvalidation4FilterEmpty : this.maxvalidation4Filter,
        this.minvalidation4Filter == null ? this.minvalidation4FilterEmpty : this.minvalidation4Filter,
        this.notes_preplasterFilter,
        this.notes_ext_framesFilter,
        this.notes_int_framesFilter,
        this.notes_SanitaryFilter,
        this.notes_part_skitingFilter,
        this.maxqslimitFilter == null ? this.maxqslimitFilterEmpty : this.maxqslimitFilter,
        this.minqslimitFilter == null ? this.minqslimitFilterEmpty : this.minqslimitFilter,
        this.complete_OverideFilter,
        this.primengTableHelper.getSorting(this.dataTable),
        this.primengTableHelper.getSkipCount(this.paginator, event),
        this.primengTableHelper.getMaxResultCount(this.paginator, event),
      )
      .subscribe((result) => {
        this.primengTableHelper.totalRecordsCount = result.totalCount;
        this.primengTableHelper.records = result.items;
        this.primengTableHelper.hideLoadingIndicator();
      });
  }

  customizeTooltip = (info: { value: number }): { text: string } => {
    return { text: `${info.value}%` };
};
  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }

  createSite(): void {
    this.createOrEditSiteModal.show();
  }

  deleteSite(site: SiteDto): void {
    this.message.confirm('', this.l('AreYouSure'), (isConfirmed) => {
      if (isConfirmed) {
        this._siteServiceProxy.delete(site.id).subscribe(() => {
          this.reloadPage();
          this.notify.success(this.l('SuccessfullyDeleted'));
        });
      }
    });
  }

  exportToExcel($event): void {
    this._siteServiceProxy
      .getSiteToExcel(
        this.filterText,
        $event,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.maxcustomeridFilter == null ? this.maxcustomeridFilterEmpty : this.maxcustomeridFilter,
        this.mincustomeridFilter == null ? this.mincustomeridFilterEmpty : this.mincustomeridFilter,
        this.companyFilter,
        this.site_nameFilter,
        this.site_address_1Filter,
        this.site_address_2Filter,
        this.site_address_3Filter,
        this.site_address_4Filter,
        this.site_address_5Filter,
        this.maxsite_statusFilter == null ? this.maxsite_statusFilterEmpty : this.maxsite_statusFilter,
        this.minsite_statusFilter == null ? this.minsite_statusFilterEmpty : this.minsite_statusFilter,
        this.purchase_orderFilter,
        this.payment_termsFilter,
        this.notes_siteFilter,
        this.notes_internalFilter,
        this.maxcalloff_noticeFilter == null ? this.maxcalloff_noticeFilterEmpty : this.maxcalloff_noticeFilter,
        this.mincalloff_noticeFilter == null ? this.mincalloff_noticeFilterEmpty : this.mincalloff_noticeFilter,
        this.deletedFilter,
        this.maxdate_startFilter === undefined || this.maxdate_startFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxdate_startFilter),
        this.mindate_startFilter === undefined || this.mindate_startFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mindate_startFilter),
        this.maxdate_completeFilter === undefined || this.maxdate_completeFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxdate_completeFilter),
        this.mindate_completeFilter === undefined || this.mindate_completeFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mindate_completeFilter),
        this.maxstatusFilter == null ? this.maxstatusFilterEmpty : this.maxstatusFilter,
        this.minstatusFilter == null ? this.minstatusFilterEmpty : this.minstatusFilter,
        this.maxcompleteFilter == null ? this.maxcompleteFilterEmpty : this.maxcompleteFilter,
        this.mincompleteFilter == null ? this.mincompleteFilterEmpty : this.mincompleteFilter,
        this.createdbyFilter,
        this.maxcreateddateFilter === undefined || this.maxcreateddateFilter === null
          ? undefined
          : this._dateTimeService.getEndOfDayForDate(this.maxcreateddateFilter),
        this.mincreateddateFilter === undefined || this.mincreateddateFilter === null
          ? undefined
          : this._dateTimeService.getStartOfDayForDate(this.mincreateddateFilter),
        this.disable_noFilter,
        this.maxvalidation1Filter == null ? this.maxvalidation1FilterEmpty : this.maxvalidation1Filter,
        this.minvalidation1Filter == null ? this.minvalidation1FilterEmpty : this.minvalidation1Filter,
        this.maxvalidation2Filter == null ? this.maxvalidation2FilterEmpty : this.maxvalidation2Filter,
        this.minvalidation2Filter == null ? this.minvalidation2FilterEmpty : this.minvalidation2Filter,
        this.maxvalidation3Filter == null ? this.maxvalidation3FilterEmpty : this.maxvalidation3Filter,
        this.minvalidation3Filter == null ? this.minvalidation3FilterEmpty : this.minvalidation3Filter,
        this.maxvalidation4Filter == null ? this.maxvalidation4FilterEmpty : this.maxvalidation4Filter,
        this.minvalidation4Filter == null ? this.minvalidation4FilterEmpty : this.minvalidation4Filter,
        this.notes_preplasterFilter,
        this.notes_ext_framesFilter,
        this.notes_int_framesFilter,
        this.notes_SanitaryFilter,
        this.notes_part_skitingFilter,
        this.maxqslimitFilter == null ? this.maxqslimitFilterEmpty : this.maxqslimitFilter,
        this.minqslimitFilter == null ? this.minqslimitFilterEmpty : this.minqslimitFilter,
        this.complete_OverideFilter,
      )
      .subscribe((result) => {
        this._fileDownloadService.downloadTempFile(result);
      });
  }

  resetFilters(): void {
    this.filterText = '';
    this.maxidFilter = this.maxidFilterEmpty;
    this.minidFilter = this.maxidFilterEmpty;
    this.maxcustomeridFilter = this.maxcustomeridFilterEmpty;
    this.mincustomeridFilter = this.maxcustomeridFilterEmpty;
    this.companyFilter = '';
    this.site_nameFilter = '';
    this.site_address_1Filter = '';
    this.site_address_2Filter = '';
    this.site_address_3Filter = '';
    this.site_address_4Filter = '';
    this.site_address_5Filter = '';
    this.maxsite_statusFilter = this.maxsite_statusFilterEmpty;
    this.minsite_statusFilter = this.maxsite_statusFilterEmpty;
    this.purchase_orderFilter = '';
    this.payment_termsFilter = '';
    this.notes_siteFilter = '';
    this.notes_internalFilter = '';
    this.maxcalloff_noticeFilter = this.maxcalloff_noticeFilterEmpty;
    this.mincalloff_noticeFilter = this.maxcalloff_noticeFilterEmpty;
    this.deletedFilter = -1;
    this.maxdate_startFilter = undefined;
    this.mindate_startFilter = undefined;
    this.maxdate_completeFilter = undefined;
    this.mindate_completeFilter = undefined;
    this.maxstatusFilter = this.maxstatusFilterEmpty;
    this.minstatusFilter = this.maxstatusFilterEmpty;
    this.maxcompleteFilter = this.maxcompleteFilterEmpty;
    this.mincompleteFilter = this.maxcompleteFilterEmpty;
    this.createdbyFilter = '';
    this.maxcreateddateFilter = undefined;
    this.mincreateddateFilter = undefined;
    this.disable_noFilter = -1;
    this.maxvalidation1Filter = this.maxvalidation1FilterEmpty;
    this.minvalidation1Filter = this.maxvalidation1FilterEmpty;
    this.maxvalidation2Filter = this.maxvalidation2FilterEmpty;
    this.minvalidation2Filter = this.maxvalidation2FilterEmpty;
    this.maxvalidation3Filter = this.maxvalidation3FilterEmpty;
    this.minvalidation3Filter = this.maxvalidation3FilterEmpty;
    this.maxvalidation4Filter = this.maxvalidation4FilterEmpty;
    this.minvalidation4Filter = this.maxvalidation4FilterEmpty;
    this.notes_preplasterFilter = '';
    this.notes_ext_framesFilter = '';
    this.notes_int_framesFilter = '';
    this.notes_SanitaryFilter = '';
    this.notes_part_skitingFilter = '';
    this.maxqslimitFilter = this.maxqslimitFilterEmpty;
    this.minqslimitFilter = this.maxqslimitFilterEmpty;
    this.complete_OverideFilter = -1;

    this.getSite();
  }

  showExcelColumnSelectionModal() {
    this._siteServiceProxy.getSiteExcelColumnsToExcel().subscribe((result) => {
      this.excelColumnSelectionModal.show(result);
    });
  }
}
