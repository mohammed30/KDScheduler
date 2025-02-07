import { AppConsts } from '@shared/AppConsts';
import { Component, Injector, ViewEncapsulation, ViewChild, OnInit, Type, Input, EventEmitter, Output } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerServiceProxy, CustomerDto } from '@shared/service-proxies/service-proxies';
import { NotifyService } from 'abp-ng2-module';
import { AppComponentBase } from '@shared/common/app-component-base';
import { TokenAuthServiceProxy } from '@shared/service-proxies/service-proxies';
import { CreateOrEditCustomerModalComponent } from './create-or-edit-customer-modal.component';

import { appModuleAnimation } from '@shared/animations/routerTransition';
import { Table } from 'primeng/table';
import { Paginator } from 'primeng/paginator';
import { LazyLoadEvent } from 'primeng/api';
import { FileDownloadService } from '@shared/utils/file-download.service';
import { filter as _filter } from 'lodash-es';
import { DateTime } from 'luxon';

import { DateTimeService } from '@app/shared/common/timing/date-time.service';
import { finalize } from 'rxjs';
import { EditSiteAppServiceProxy } from '@app/main/editSite/editSite.service';

@Component({
  templateUrl: './customer.popup.component.html',
  styleUrls: ['./customer.popup.component.css'],
  encapsulation: ViewEncapsulation.None,
  animations: [appModuleAnimation()],
  selector: 'app-popup-customer',
})
export class CustomerPopupComponent extends AppComponentBase {
  @ViewChild('createOrEditCustomerModal', { static: true })
  createOrEditCustomerModal: CreateOrEditCustomerModalComponent;
  @ViewChild('houseModal', { static: false }) houseModal: CreateOrEditCustomerModalComponent;
  @Input() siteId: string;
  @ViewChild('dataTable', { static: true }) dataTable: Table;
  @ViewChild('paginator', { static: true }) paginator: Paginator;
  @Output() siteUpdated: EventEmitter<void> = new EventEmitter<void>();

  advancedFiltersAreShown = false;
  filterText = '';
  maxidFilter: number;
  maxidFilterEmpty: number;
  minidFilter: number;
  minidFilterEmpty: number;
  companyFilter = '';
  address_1Filter = '';
  address_2Filter = '';
  address_3Filter = '';
  address_4Filter = '';
  address_5Filter = '';
  telephoneFilter = '';
  mobileFilter = '';
  contactFilter = '';
  emailFilter = '';
  notesFilter = '';
  maxstatusFilter: number;
  maxstatusFilterEmpty: number;
  minstatusFilter: number;
  minstatusFilterEmpty: number;
  faxFilter = '';
  deletedFilter = 0;
  static createOrEditCustomerModal: any[] | Type<any>;

  constructor(
    injector: Injector,
    private _customerServiceProxy: CustomerServiceProxy,
    private _notifyService: NotifyService,
    private _tokenAuth: TokenAuthServiceProxy,
    private _activatedRoute: ActivatedRoute,
    private _fileDownloadService: FileDownloadService,
    private _dateTimeService: DateTimeService,
    private _EditSiteAppServiceProxy: EditSiteAppServiceProxy,
  ) {
    super(injector);
  }

  getCustomer(event?: LazyLoadEvent) {
    if (this.primengTableHelper.shouldResetPaging(event)) {
      this.paginator.changePage(0);
      if (this.primengTableHelper.records && this.primengTableHelper.records.length > 0) {
        return;
      }
    }

    this.primengTableHelper.showLoadingIndicator();

    this._customerServiceProxy
      .getAll(
        this.filterText,
        this.maxidFilter == null ? this.maxidFilterEmpty : this.maxidFilter,
        this.minidFilter == null ? this.minidFilterEmpty : this.minidFilter,
        this.companyFilter,
        this.address_1Filter,
        this.address_2Filter,
        this.address_3Filter,
        this.address_4Filter,
        this.address_5Filter,
        this.telephoneFilter,
        this.mobileFilter,
        this.contactFilter,
        this.emailFilter,
        this.notesFilter,
        this.maxstatusFilter == null ? this.maxstatusFilterEmpty : this.maxstatusFilter,
        this.minstatusFilter == null ? this.minstatusFilterEmpty : this.minstatusFilter,
        this.faxFilter,
        this.deletedFilter,
        'company',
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

  createCustomer(): void {
    this.createOrEditCustomerModal.show();
  }
  updateCustomer(customer: Number): void {
    // this.message.confirm(
    //   'Are you sure you want to change the Customer?',
    //   '',
    //   (result: boolean) => {
    //     if (result) {
    var CustomerId=customer.toString();
      debugger;
      // string customerid = customer.id.toString();
       this.updateCustomerByID(this.siteId,CustomerId);
       
  // this.updateCustomer(siteId ): void { 


  // }
        // }
      // }
    // );

  }
  updateCustomerByID(siteId:string,customerId:string ): void { 
    this._EditSiteAppServiceProxy.updateSiteCustomerByID(siteId,customerId)
    .pipe()
    .subscribe(() => {
      // this.reloadPage();
      // this.notify.success(this.l('SuccessfullyUpdated'));
      this.siteUpdated.emit();         
    });      

  }
  deleteCustomer(customer: CustomerDto): void {
    this.message.confirm('', this.l('AreYouSure'), (isConfirmed) => {
      if (isConfirmed) {
        customer.deleted = true;
        //customer.status = 0;
        customer.id = customer.id;
        this._customerServiceProxy
        .delete(customer.id)
        .pipe()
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
    this.companyFilter = '';
    this.address_1Filter = '';
    this.address_2Filter = '';
    this.address_3Filter = '';
    this.address_4Filter = '';
    this.address_5Filter = '';
    this.telephoneFilter = '';
    this.mobileFilter = '';
    this.contactFilter = '';
    this.emailFilter = '';
    this.notesFilter = '';
    this.maxstatusFilter = this.maxstatusFilterEmpty;
    this.minstatusFilter = this.maxstatusFilterEmpty;
    this.faxFilter = '';
    this.deletedFilter = -1;

    this.getCustomer();
  }
}
