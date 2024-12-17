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
  encapsulation: ViewEncapsulation.None,
  styleUrls: ['./reminders.component.css'],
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
  deletedFilter = 0;
  ignoreFilter = -1;
  removeFilter = 0;
  repeatFilter = -1;
  typeFilter = '';

  reminders = new RemindersDto();
  selectedReminder: any;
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

  getReminders(event?: LazyLoadEvent): void {
    // Show loading indicator
    this.primengTableHelper.showLoadingIndicator();
  
    // Call the reminders API
    this._remindersServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter ?? this.maxidFilterEmpty,
        this.minidFilter ?? this.minidFilterEmpty,
        this.maxreferenceFilter ?? this.maxreferenceFilterEmpty,
        this.minreferenceFilter ?? this.minreferenceFilterEmpty,
        this.maxdateFilter
          ? this._dateTimeService.getEndOfDayForDate(this.maxdateFilter)
          : undefined,
        this.mindateFilter
          ? this._dateTimeService.getStartOfDayForDate(this.mindateFilter)
          : undefined,
        this.descriptionFilter,
        this.notesFilter,
        this.deletedFilter,
        this.ignoreFilter,
        this.removeFilter,
        this.repeatFilter,
        this.typeFilter,
        this.primengTableHelper.getSorting(this.dataTable),
        this.primengTableHelper.getSkipCount(this.paginator, event),
        this.primengTableHelper.getMaxResultCount(this.paginator, event)
      )
      .subscribe({
        next: (result) => {
          // Update table data and total record count
          this.primengTableHelper.totalRecordsCount = result.totalCount;
          this.primengTableHelper.records = result.items;
  
          // Assign reminders or fallback to an empty DTO
          if (result.totalCount > 0) {
            this.reminders = result.items[0].reminders;
          } else {
            this.reminders = new RemindersDto();
          }
  
          console.log('Fetched reminders:', this.reminders);
  
          // Hide the loading indicator
          this.primengTableHelper.hideLoadingIndicator();
        },
        error: (error) => {
          // Log the error and hide the loading indicator
          console.error('Error fetching reminders:', error);
          this.primengTableHelper.hideLoadingIndicator();
        },
        complete: () => {
          // Log completion of API call
          console.log('API call completed');
        },
      });
  }
  
  
  get formattedDate(): string {
    return this.reminders.date
    ? this.reminders.date.toString().split('T')[0]
    : '';
}
set formattedDate(value: string) {
    this.reminders.date  = value ? DateTime.fromISO(value) : undefined; // Convert string to Date or set to null
}
  reloadPage(): void {
    this.paginator.changePage(this.paginator.getPage());
  }
  onEdit(field: string, reminders: any, newValue: any): void {
       
    this._remindersServiceProxy
    .createOrEdit(reminders)
    .pipe( )
    .subscribe(() => {
      this.notify.info(this.l('SavedSuccessfully'));
      if(field==='remove'){
      this.getReminders();
      }
    });
    console.log('Reminder after update:', reminders);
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
    this.deletedFilter = 0;
    this.ignoreFilter = -1;
    this.removeFilter = 0;
    this.repeatFilter = -1;
    this.typeFilter = '';

    this.getReminders();
  }
  getCancelType() {
    this.typeFilter='Cancel'
    this.removeFilter = 0;
this.getReminders();
    console.log('CancelType');
  }
  getCallOffType() {
    this.typeFilter='Calloff'
    this.removeFilter = 0;
    this.getReminders();

    console.log('CallOffType');
  }
  getAllTypes() {
    this.typeFilter=''
    this.removeFilter = 0;
    this.getReminders();

    console.log('AllTypes');
  }
  getRemoved() {
    this.typeFilter=''
    this.removeFilter = 1;
this.getReminders();

    console.log('Removed');
  }
  onRowSelect(event: any) {
    console.log('Row selected:', event.data.reminders.id, event.data.reminders.description);
    this.reminders= event.data.reminders;
  }

  onRowUnselect(event: any) {
    console.log('Row unselected:', event.data);
  }
}
