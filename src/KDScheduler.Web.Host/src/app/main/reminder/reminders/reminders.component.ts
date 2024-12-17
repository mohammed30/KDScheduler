import { AppConsts } from '@shared/AppConsts';
import { Component, Injector, ViewEncapsulation, ViewChild, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { RemindersServiceProxy, RemindersDto } from '@shared/service-proxies/service-proxies';
import { NotifyService } from 'abp-ng2-module';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { CreateOrEditRemindersModalComponent } from './create-or-edit-reminders-modal.component';

import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';

@Component({
  templateUrl: './reminders.component.html',
  styleUrls: ['./reminders.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()],
})
export class RemindersComponent extends AppComponentBase {
  @ViewChild('createOrEditRemindersModal', { static: true })
  createOrEditRemindersModal: CreateOrEditRemindersModalComponent;

  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  maxreferenceFilter: number;
  maxreferenceFilterEmpty: number;
  minreferenceFilter: number;
  minreferenceFilterEmpty: number;
  maxdateFilter: DateTime;
  mindateFilter: DateTime;
  descriptionFilter = '';
  notesFilter = '';
  deletedFilter = -1;
  ignoreFilter = -1;
  removeFilter = -1;
  repeatFilter = -1;
  typeFilter = '';

  constructor(
    injector: Injector,
    private _remindersServiceProxy: RemindersServiceProxy,
    private _notifyService: NotifyService,
    private _tokenAuth: TokenAuthServiceProxy,
    private _activatedRoute: ActivatedRoute,
    private _fileDownloadService: FileDownloadService,
    private _dateTimeService: DateTimeService,
  ) {
    super(injector);
  }
  ngOnInit(): void {
    //this.getReminders() ;
    
}
  // getReminders(event?: LazyLoadEvent) {
  //   if (this.primengTableHelper.shouldResetPaging(event)) {
  //     this.paginator.changePage(0);
  //     if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
  //       return;
  //     }
  //   }

  //   this.primengTableHelper.showLoadingIndicator();

  //   this._remindersServiceProxy
  //     .getAll(
  //       this.filterText,
  //       this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
  //       this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
  //       this.maxreferenceFilter == null ? this.maxreferenceFilterEmpty : this.maxreferenceFilter,
  //       this.minreferenceFilter == null ? this.minreferenceFilterEmpty : this.minreferenceFilter,
  //       this.maxdateFilter === undefined || this.maxdateFilter === null
  //         ? undefined
  //         : this._dateTimeService.getEndOfDayForDate(this.maxdateFilter),
  //       this.mindateFilter === undefined || this.mindateFilter === null
  //         ? undefined
  //         : this._dateTimeService.getStartOfDayForDate(this.mindateFilter),
  //       this.descriptionFilter,
  //       this.notesFilter,
  //       this.deletedFilter,
  //       this.ignoreFilter,
  //       this.removeFilter,
  //       this.repeatFilter,
  //       this.typeFilter,
  //       this.primengTableHelper.getSorting(this.dataTable),
  //       this.primengTableHelper.getSkipCount(this.paginator, event),
  //       1100,
  //     )
  //     .subscribe((result) => {
  //       this.primengTableHelper.totalRecordsCount = result.totalCount;
  //       this.primengTableHelper.records = result.items;
  //       this.primengTableHelper.hideLoadingIndicator();
  //     });
  // }
  getReminders(event?: LazyLoadEvent) {
  this.primengTableHelper.showLoadingIndicator();

  // Log the parameters passed to the API
  console.log('Filter Text:', this.filterText);
  console.log('Max ID Filter:', this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter);
  console.log('Min ID Filter:', this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter);
  console.log(
    'Max Reference Filter:',
    this.maxreferenceFilter == null ? this.maxreferenceFilterEmpty : this.maxreferenceFilter
  );
  console.log(
    'Min Reference Filter:',
    this.minreferenceFilter == null ? this.minreferenceFilterEmpty : this.minreferenceFilter
  );
  console.log(
    'Max Date Filter:',
    this.maxdateFilter === undefined || this.maxdateFilter === null
      ? undefined
      : this._dateTimeService.getEndOfDayForDate(this.maxdateFilter)
  );
  console.log(
    'Min Date Filter:',
    this.mindateFilter === undefined || this.mindateFilter === null
      ? undefined
      : this._dateTimeService.getStartOfDayForDate(this.mindateFilter)
  );
  console.log('Description Filter:', this.descriptionFilter);
  console.log('Notes Filter:', this.notesFilter);
  console.log('Deleted Filter:', this.deletedFilter);
  console.log('Ignore Filter:', this.ignoreFilter);
  console.log('Remove Filter:', this.removeFilter);
  console.log('Repeat Filter:', this.repeatFilter);
  console.log('Type Filter:', this.typeFilter);
  console.log('Sorting:', this.primengTableHelper.getSorting(this.dataTable));
  console.log('Skip Count:', this.primengTableHelper.getSkipCount(this.paginator, event));
  console.log('Max Result Count:', 1100);
  
  this._remindersServiceProxy
    .getAll(
      this.filterText,
      this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
      this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
      this.maxreferenceFilter == null ? this.maxreferenceFilterEmpty : this.maxreferenceFilter,
      this.minreferenceFilter == null ? this.minreferenceFilterEmpty : this.minreferenceFilter,
      this.maxdateFilter === undefined || this.maxdateFilter === null
        ? undefined
        : this._dateTimeService.getEndOfDayForDate(this.maxdateFilter),
      this.mindateFilter === undefined || this.mindateFilter === null
        ? undefined
        : this._dateTimeService.getStartOfDayForDate(this.mindateFilter),
      this.descriptionFilter,
      this.notesFilter,
      this.deletedFilter,
      this.ignoreFilter,
      this.removeFilter,
      this.repeatFilter,
      this.typeFilter,
      this.primengTableHelper.getSorting(this.dataTable),
      this.primengTableHelper.getSkipCount(this.paginator, event),
      1100
    )
    .subscribe({
      next: (result) => {
        console.log('API Result:', result); // Log the result from the API
        this.primengTableHelper.totalRecordsCount = result.totalCount;
        this.primengTableHelper.records = result.items;
        this.primengTableHelper.hideLoadingIndicator();
      },
      error: (error) => {
        console.error('Error fetching reminders:', error); // Log any errors
        this.primengTableHelper.hideLoadingIndicator();
      },
      complete: () => {
        console.log('API call completed'); // Log when the call completes
      },
    });
  }
  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }

  createReminders(): void {
    this.createOrEditRemindersModal.show();
  }

  deleteReminders(reminders: RemindersDto): void {
    this.message.confirm('', this.l('AreYouSure'), (isConfirmed) => {
      if (isConfirmed) {
        this._remindersServiceProxy.delete(reminders.id).subscribe(() => {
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
    this.maxreferenceFilter = this.maxreferenceFilterEmpty;
    this.minreferenceFilter = this.maxreferenceFilterEmpty;
    this.maxdateFilter = undefined;
    this.mindateFilter = undefined;
    this.descriptionFilter = '';
    this.notesFilter = '';
    this.deletedFilter = -1;
    this.ignoreFilter = -1;
    this.removeFilter = -1;
    this.repeatFilter = -1;
    this.typeFilter = '';

    this.getReminders();
  }
}
