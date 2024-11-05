import { Component, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    EntityDtoOfInt64,
    UpdateUserPermissionsInput,
    Staff_bankholidayServiceProxy,
    PagedResultDtoOfGetStaff_bankholidayForViewDto,
    Staff_bankholidayDto,
    GetStaff_bankholidayForViewDto,
    CreateOrEditStaff_bankholidayDto,
} from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { PermissionTreeComponent } from '../shared/permission-tree.component';
import { finalize } from 'rxjs/operators';
import { DateTime } from 'luxon';
@Component({
    selector: 'bankHolidaysModal',
    templateUrl: './bank-holidays-modal.component.html',
})
export class BankHolidaysModalComponent extends AppComponentBase {
    @ViewChild('bankHolidaysModal', { static: true }) modal: ModalDirective;
    @ViewChild('permissionTree') permissionTree: PermissionTreeComponent;

    saving = false;
    resettingPermissions = false;
    userId: number;
    userName: string;
    getStaff_bankholidayForViewDto :GetStaff_bankholidayForViewDto[]
    DeletedStaff_bankholidays :GetStaff_bankholidayForViewDto[] = []; 
    AddedStaff_bankholidays :GetStaff_bankholidayForViewDto[]
    UpdatedStaff_bankholidays :GetStaff_bankholidayForViewDto[]
    NewgetStaff_bankholidayForViewDto :GetStaff_bankholidayForViewDto[]
    CreateOrEditStaff_bankholidayDto:CreateOrEditStaff_bankholidayDto = new CreateOrEditStaff_bankholidayDto;


    newStaff: Staff_bankholidayDto = new Staff_bankholidayDto;
    newdata:GetStaff_bankholidayForViewDto = new GetStaff_bankholidayForViewDto;
    constructor(injector: Injector, private _staffBankHolidaysService: Staff_bankholidayServiceProxy) {
        super(injector);
    }
    formatDate(dateTime: Date): string {
        if (!dateTime) return '';
        const date = new Date(dateTime);
        return date.toISOString().split('T')[0]; // Convert to 'YYYY-MM-DD' format
    }
    
    parseDate(dateString: string): Date {
        if (!dateString) return null;
        return new Date(dateString); // Convert back to Date object
    }
    addRow() {
        this.newStaff.deleted=false
        this.newStaff.description=""
        this.newStaff.fromdate=DateTime.now()
        this.newStaff.todate=DateTime.now()
        this.newdata.staff_bankholiday=(this.newStaff)
        this.NewgetStaff_bankholidayForViewDto.push(this.newdata)       
      }    
    
      deleteRow(index: number) {
        
        this.DeletedStaff_bankholidays.push(this.NewgetStaff_bankholidayForViewDto[index])
        this.NewgetStaff_bankholidayForViewDto.splice(index, 1);
      }
     
    show(userId: number, userName?: string): void {
        this.userId = userId;
        this.userName = userName;

        this._staffBankHolidaysService.getAll(undefined,undefined,undefined,
            undefined,undefined,undefined,undefined,
            undefined,0,undefined,undefined,200).subscribe((result) => {
this.NewgetStaff_bankholidayForViewDto=result.items
          this.getStaff_bankholidayForViewDto= result.items
            this.modal.show();
        });
    }

    save(): void {
        for (const newItem of this.NewgetStaff_bankholidayForViewDto) {
            for (const item of this.getStaff_bankholidayForViewDto) {
                if (newItem.staff_bankholiday.id== item.staff_bankholiday.id) {
                    console.log(newItem, item.staff_bankholiday.id)
                    if (
                        newItem.staff_bankholiday.fromdate !== item.staff_bankholiday.fromdate ||
                        newItem.staff_bankholiday.todate !== item.staff_bankholiday.todate ||
                        newItem.staff_bankholiday.description !== item.staff_bankholiday.description ||
                        newItem.staff_bankholiday.deleted !== item.staff_bankholiday.deleted
                    ) {
                        this.CreateOrEditStaff_bankholidayDto.id = newItem.staff_bankholiday.id
                        this.CreateOrEditStaff_bankholidayDto.deleted = newItem.staff_bankholiday.deleted
                        this.CreateOrEditStaff_bankholidayDto.fromdate = newItem.staff_bankholiday.fromdate
                        this.CreateOrEditStaff_bankholidayDto.description = newItem.staff_bankholiday.description
                        this.CreateOrEditStaff_bankholidayDto.todate = newItem.staff_bankholiday.todate

                        this._staffBankHolidaysService
                        .createOrEdit(this.CreateOrEditStaff_bankholidayDto)
                        .pipe(
                            finalize(() => {
                                this.saving = false;
                            }),
                        )
                        .subscribe(() => {
                            this.notify.info(this.l('Updated Successfully'));
                            this.close();                            
                        });
                        
                    }
                }
            }
        }
        for (const newItem of this.NewgetStaff_bankholidayForViewDto) {
            if(newItem.staff_bankholiday.id == null){
                        this.CreateOrEditStaff_bankholidayDto.deleted = newItem.staff_bankholiday.deleted
                        this.CreateOrEditStaff_bankholidayDto.fromdate = newItem.staff_bankholiday.fromdate
                        this.CreateOrEditStaff_bankholidayDto.description = newItem.staff_bankholiday.description
                        this.CreateOrEditStaff_bankholidayDto.todate = newItem.staff_bankholiday.todate

                        this._staffBankHolidaysService
                        .createOrEdit(this.CreateOrEditStaff_bankholidayDto)
                        .pipe(
                            finalize(() => {
                                this.saving = false;
                            }),
                        )
                        .subscribe(() => {
                            this.notify.info(this.l('Updated Successfully'));
                            this.close();                            
                        });
                    }
        }
        for (const item of this.DeletedStaff_bankholidays) {
            this._staffBankHolidaysService
            .delete(item.staff_bankholiday.id)
            .pipe(
                finalize(() => {
                    this.saving = false;
                }),
            )
            .subscribe(() => {               
                this.close();                            
            });
        }
        
    }

    resetPermissions(): void {
        
        
    }
    
   
    close(): void {
        this.modal.hide();
    }
}
