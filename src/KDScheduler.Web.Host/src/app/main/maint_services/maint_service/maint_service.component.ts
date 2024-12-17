import { AppConsts } from '@shared/AppConsts';
import { Component, Injector, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Maint_serviceServiceProxy, Maint_serviceDto } from '@shared/service-proxies/service-proxies';
import { NotifyService } from 'abp-ng2-module';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { CreateOrEditMaint_serviceModalComponent } from './create-or-edit-maint_service-modal.component';

import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  templateUrl: './maint_service.component.html',
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./maint_service.component.css'],
  animations: [appModuleAnimation()],
})
export class Maint_serviceComponent extends AppComponentBase {
  @ViewChild('createOrEditMaint_serviceModal', { static: true })
  createOrEditMaint_serviceModal: CreateOrEditMaint_serviceModalComponent;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  service_nameFilter = '';
  maxpriorityFilter: number;
  maxpriorityFilterEmpty: number;
  minpriorityFilter: number;
  minpriorityFilterEmpty: number;
  includeFilter = -1;
  deletedFilter = 0;
  permetreFilter = -1;
  maxunit_costFilter: number;
  maxunit_costFilterEmpty: number;
  minunit_costFilter: number;
  minunit_costFilterEmpty: number;
  maxunit_sellFilter: number;
  maxunit_sellFilterEmpty: number;
  minunit_sellFilter: number;
  minunit_sellFilterEmpty: number;
  exclude_noFilter = -1;

  constructor(
    injector: Injector,
    private _maint_serviceServiceProxy: Maint_serviceServiceProxy,
    private _notifyService: NotifyService,
    private _tokenAuth: TokenAuthServiceProxy,
    private _activatedRoute: ActivatedRoute,
    private _fileDownloadService: FileDownloadService,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }

  getMaint_service(event?: LazyLoadEvent) {
    if (this.primengTableHelper.shouldResetPaging(event)) {
      this.paginator.changePage(0);
      if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
        return;
      }
    }

    this.primengTableHelper.showLoadingIndicator();
    this.dataTable.sortField='priority'
    this._maint_serviceServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.service_nameFilter,
        this.maxpriorityFilter == null ? this.maxpriorityFilterEmpty : this.maxpriorityFilter,
        this.minpriorityFilter == null ? this.minpriorityFilterEmpty : this.minpriorityFilter,
        this.includeFilter,
        this.deletedFilter,
        this.permetreFilter,
        this.maxunit_costFilter == null ? this.maxunit_costFilterEmpty : this.maxunit_costFilter,
        this.minunit_costFilter == null ? this.minunit_costFilterEmpty : this.minunit_costFilter,
        this.maxunit_sellFilter == null ? this.maxunit_sellFilterEmpty : this.maxunit_sellFilter,
        this.minunit_sellFilter == null ? this.minunit_sellFilterEmpty : this.minunit_sellFilter,
        this.exclude_noFilter,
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

  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }

  createMaint_service(): void {
    this.createOrEditMaint_serviceModal.show();
  }

  deleteMaint_service(maint_service: Maint_serviceDto): void {
    this.message.confirm('', this.l('AreYouSure'), (isConfirmed) => {
      if (isConfirmed) {
        maint_service.deleted=true;
        this._maint_serviceServiceProxy
        .createOrEdit(maint_service)        
        .subscribe(() => {
          this.reloadPage();
          this.notify.success(this.l('SuccessfullyDeleted'));
        });
       
      }
    });
  }

  resetFilters(): void {
    this.filterText = '';
    this.maxidFilter = this.maxidFilterEmpty;
    this.minidFilter = this.maxidFilterEmpty;
    this.service_nameFilter = '';
    this.maxpriorityFilter = this.maxpriorityFilterEmpty;
    this.minpriorityFilter = this.maxpriorityFilterEmpty;
    this.includeFilter = -1;
    this.deletedFilter = -1;
    this.permetreFilter = -1;
    this.maxunit_costFilter = this.maxunit_costFilterEmpty;
    this.minunit_costFilter = this.maxunit_costFilterEmpty;
    this.maxunit_sellFilter = this.maxunit_sellFilterEmpty;
    this.minunit_sellFilter = this.maxunit_sellFilterEmpty;
    this.exclude_noFilter = -1;

    this.getMaint_service();
  }
}
