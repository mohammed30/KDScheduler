import { Component, ElementRef, Injector, ViewChild } from '@angular/core';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    AccountServiceProxy,
    IsTenantAvailableInput,
    IsTenantAvailableOutput,
    TenantAvailabilityState,
} from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import { finalize } from 'rxjs/operators';

// Declare the abp global object for TypeScript
declare const abp: any;

@Component({
    selector: 'tablet-tenant-change-modal',
    templateUrl: './tenant-change-modal.component.html',
    styleUrls: ['./tenant-change-modal.component.css']
})
export class TabletTenantChangeModalComponent extends AppComponentBase {
    @ViewChild('tenantChangeModal', { static: true }) modal: ModalDirective;
    @ViewChild('tenancyNameInput', { static: true }) tenancyNameInput: ElementRef;

    tenancyName = '';
    isSwitchToTenant = true;
    active = false;
    saving = false;
    submitButtonText = '';

    constructor(private _accountService: AccountServiceProxy, injector: Injector) {
        super(injector);
    }

    show(tenancyName: string): void {
        this.tenancyName = tenancyName || '';
        this.isSwitchToTenant = !!this.tenancyName;
        this.updateSubmitButtonText();
        this.active = true;
        this.modal.show();
    }

    updateSubmitButtonText(): void {
        this.submitButtonText = this.isSwitchToTenant ? 
            this.l('SwitchToTheTenant') : 
            this.l('SwitchToTheHost');
    }

    onShown(): void {
        setTimeout(() => {
            if (this.tenancyNameInput) {
                this.tenancyNameInput.nativeElement.focus();
            }
        }, 100);
    }

    save(): void {
        if (!this.isSwitchToTenant || !this.tenancyName) {
            abp.multiTenancy.setTenantIdCookie(undefined);
            this.close();
            location.reload();
            return;
        }

        let input = new IsTenantAvailableInput();
        input.tenancyName = this.tenancyName;

        this.saving = true;
        this._accountService
            .isTenantAvailable(input)
            .pipe(
                finalize(() => {
                    this.saving = false;
                })
            )
            .subscribe((result: IsTenantAvailableOutput) => {
                switch (result.state) {
                    case TenantAvailabilityState.Available:
                        abp.multiTenancy.setTenantIdCookie(result.tenantId);
                        this.close();
                        location.reload();
                        return;
                    case TenantAvailabilityState.InActive:
                        this.message.warn(this.l('TenantIsNotActive', this.tenancyName));
                        break;
                    case TenantAvailabilityState.NotFound:
                        this.message.warn(this.l('ThereIsNoTenantDefinedWithName{0}', this.tenancyName));
                        break;
                }
            });
    }

    close(): void {
        this.active = false;
        this.modal.hide();
    }
} 