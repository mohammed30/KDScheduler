import { Component, EventEmitter, Injector, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { AppConsts } from '@shared/AppConsts';
import { AppComponentBase } from '@shared/common/app-component-base';
import {
    AdminStaff,
    ApplicatorStaff,
    CreateOrEditStaffDto,
    CreateOrUpdateUserInput,
    OrganizationUnitDto,
    PasswordComplexitySetting,
    ProfileServiceProxy,
    
    StaffDto,
    
    StaffServiceProxy,
    
    UserEditDto,
    UserRoleDto,
    UserServiceProxy,
    WageType,
    
} from '@shared/service-proxies/service-proxies';
import { ModalDirective } from 'ngx-bootstrap/modal';
import {
    IOrganizationUnitsTreeComponentData,
    OrganizationUnitsTreeComponent,
} from '../shared/organization-unit-tree.component';
import { map as _map, filter as _filter } from 'lodash-es';
import { finalize } from 'rxjs/operators';
import { PasswordMeterComponent } from '@metronic/app/kt/components';
import { DateTime } from 'luxon';

@Component({
    selector: 'createOrEditUserModal',
    templateUrl: './create-or-edit-user-modal.component.html',
    encapsulation: ViewEncapsulation.None,
    styleUrls: ['create-or-edit-user-modal.component.less'],
})
export class CreateOrEditUserModalComponent extends AppComponentBase {
    @ViewChild('createOrEditModal', { static: true }) modal: ModalDirective;
    @ViewChild('organizationUnitTree') organizationUnitTree: OrganizationUnitsTreeComponent;

    @Output() modalSave: EventEmitter<any> = new EventEmitter<any>();

    active = false;
    saving = false;
    canChangeUserName = true;
    canChangeProfilePicture = false;
    isTwoFactorEnabled: boolean = this.setting.getBoolean('Abp.Zero.UserManagement.TwoFactorLogin.IsEnabled');
    isLockoutEnabled: boolean = this.setting.getBoolean('Abp.Zero.UserManagement.UserLockOut.IsEnabled');
    passwordComplexitySetting: PasswordComplexitySetting = new PasswordComplexitySetting();

    user: UserEditDto = new UserEditDto();
   staff: CreateOrEditStaffDto = new CreateOrEditStaffDto();
    roles: UserRoleDto[];
    sendActivationEmail = true;
    setRandomPassword = true;
    passwordComplexityInfo = '';
    profilePicture: string;
    allowedUserNameCharacters = '';
    isSMTPSettingsProvided = false;
    passwordMeterInitialized = false;
    AdminStaff = AdminStaff;
    ApplicatorStaff = ApplicatorStaff;
    allOrganizationUnits: OrganizationUnitDto[];
    memberedOrganizationUnits: string[];
    userPasswordRepeat = '';
selectedAdmin = '';
selectedApplicator='';
holidaysRemaining =0;
selectedWageType: WageType = WageType.No; 
wageTypes = WageType;
    constructor(
        injector: Injector,
        private _userService: UserServiceProxy,
        private _staffService: StaffServiceProxy,
        private _profileService: ProfileServiceProxy,
    ) {
        super(injector);
    }

    show(userId?: number): void {
        if (!userId) {
            this.active = true;
            this.setRandomPassword = true;
            this.sendActivationEmail = true;
            this.canChangeProfilePicture = false;
        } else {
            this.canChangeProfilePicture = this.permission.isGranted('Pages.Administration.Users.ChangeProfilePicture');
        }

        this._userService.getUserForEdit(userId).subscribe((userResult) => {
            this.user = userResult.user;
            this.roles = userResult.roles;
            this.canChangeUserName = this.user.userName !== AppConsts.userManagement.defaultAdminUserName;
            this.allowedUserNameCharacters = userResult.allowedUserNameCharacters;
            this.isSMTPSettingsProvided = userResult.isSMTPSettingsProvided;
            this.sendActivationEmail = userResult.isSMTPSettingsProvided;

            this.allOrganizationUnits = userResult.allOrganizationUnits;
            this.memberedOrganizationUnits = userResult.memberedOrganizationUnits;

            this.getProfilePicture(userId);

            if (userId) {
                this.active = true;

                setTimeout(() => {
                    this.setRandomPassword = false;
                }, 0);

                this.sendActivationEmail = false;
            }

            this._profileService.getPasswordComplexitySetting().subscribe((passwordComplexityResult) => {
                this.passwordComplexitySetting = passwordComplexityResult.setting;
                this.setPasswordComplexityInfo();
               
            });
        });
        //if (userId) {
        //this._staffService.getStaffForEdit(1).subscribe((staffResult) => {
           
               // this.staff = staffResult.staff;
               // this.selectedAdmin = AdminStaff[this.staff.admin];
               // this.selectedApplicator = ApplicatorStaff[this.staff.applicator];
               // this.selectedWageType = this.staff.wagetype;
              //  this.holidaysRemaining = this.staff.holidays - this.staff.holidays_booked - this.staff.holidays_ill;
          //  }); } else {
                // Initialize properties for a new staff entry
                this.staff = new CreateOrEditStaffDto()
                
                this.staff.admin= AdminStaff.NoAccess,      
                this.staff.applicator= ApplicatorStaff.No, 
                this.staff.wagetype= WageType.No,            
                this.staff.holidays= 0,
                this.staff.holidays_booked= 0,
                this.staff.holidays_ill= 0,
                this.staff.position='';
                this.selectedAdmin = 'NoAccess';
                this.selectedApplicator = 'No';
                this.selectedWageType = WageType.No;
                this.holidaysRemaining = 0; 
                this.staff.started=DateTime.now().toUTC();
                this.staff.ended= DateTime.now().toUTC();
           // }  
        this.modal.show();
    }
    get formattedStarted(): string {
        return this.staff.started ? this.staff.started.toISODate() : '';
    }
    set formattedStarted(value: string) {
        this.staff.started = value ? DateTime.fromISO(value) : undefined; // Convert string to Date or set to null
    }
    get formattedEnded(): string {
        return this.staff.ended ? this.staff.ended.toISODate() : '';
    }
    set formattedEnded(value: string) {
        this.staff.ended = value ? DateTime.fromISO(value) : undefined;  // Convert string to Date or set to null
    }
    onWageTypeChange(value: number) {
        this.selectedWageType = value; // Update the selected wage type
        this.staff.wagetype = value; // Also update staff.wagetype
    }
    setPasswordComplexityInfo(): void {
        this.passwordComplexityInfo = '<ul>';

        if (this.passwordComplexitySetting.requireDigit) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireDigit_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireLowercase) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireLowercase_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireUppercase) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireUppercase_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requireNonAlphanumeric) {
            this.passwordComplexityInfo += '<li>' + this.l('PasswordComplexity_RequireNonAlphanumeric_Hint') + '</li>';
        }

        if (this.passwordComplexitySetting.requiredLength) {
            this.passwordComplexityInfo +=
                '<li>' +
                this.l('PasswordComplexity_RequiredLength_Hint', this.passwordComplexitySetting.requiredLength) +
                '</li>';
        }

        this.passwordComplexityInfo += '</ul>';
    }

    getProfilePicture(userId: number): void {
        if (!userId) {
            this.profilePicture = this.appRootUrl() + 'assets/common/images/default-profile-picture.png';
            return;
        }

        this._profileService.getProfilePictureByUser(userId).subscribe((result) => {
            if (result && result.profilePicture) {
                this.profilePicture = 'data:image/jpeg;base64,' + result.profilePicture;
            } else {
                this.profilePicture = this.appRootUrl() + 'assets/common/images/default-profile-picture.png';
            }
        });
    }
   
      adminStaffOptions = Object.keys(AdminStaff)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      name: key,
      value: AdminStaff[key as keyof typeof AdminStaff],
    }));
    applicatorStaffOptions = Object.keys(ApplicatorStaff)
    .filter((key) => isNaN(Number(key)))
    .map((key) => ({
      name: key,
      value: ApplicatorStaff[key as keyof typeof ApplicatorStaff],
    }));
      
      onAdminSelectionChange(selectedValue: number) {
        console.log('Selected Admin Level:', parseInt(selectedValue.toString().split(',')[0], 10));
        this.selectedAdmin = AdminStaff[parseInt(selectedValue.toString().split(',')[0], 10)]; 
        this.staff.admin= parseInt(selectedValue.toString().split(',')[0], 10);            
      }
      onAPplicatorSelectionChange(selectedValue: number) {
        console.log('Selected ApplicatorStaff Level:', parseInt(selectedValue.toString().split(',')[0], 10));
        this.selectedApplicator = ApplicatorStaff[parseInt(selectedValue.toString().split(',')[0], 10)];  
        this.staff.applicator= parseInt(selectedValue.toString().split(',')[0], 10);      
      }
    onShown(): void {
        this.organizationUnitTree.data = <IOrganizationUnitsTreeComponentData>{
            allOrganizationUnits: this.allOrganizationUnits,
            selectedOrganizationUnits: this.memberedOrganizationUnits,
        };

        document.getElementById('Name').focus();
    }

    save(): void {
        let input = new CreateOrUpdateUserInput();

        input.user = this.user;
        input.setRandomPassword = this.setRandomPassword;
        input.sendActivationEmail = this.sendActivationEmail;
        input.assignedRoleNames = _map(
            _filter(this.roles, { isAssigned: true, inheritedFromOrganizationUnit: false }),
            (role) => role.roleName,
        );

        input.organizationUnits = this.organizationUnitTree.getSelectedOrganizationIds();

        this.saving = true;
        this._userService
            .createOrUpdateUser(input)
            .pipe(
                finalize(() => {
                    this.saving = false;
                }),
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
           
let staffInput = new CreateOrEditStaffDto()

staffInput.admin = this.staff.admin;
staffInput.status = 0;
staffInput.payrole_ref = "";
staffInput.position=this.staff.position;
staffInput.holidays=this.staff.holidays;
staffInput.holidays_booked=this.staff.holidays_booked;
staffInput.holidays_ill=this.staff.holidays_ill;
staffInput.wage=this.staff.wage;
staffInput.wagetype=this.staff.wagetype;
staffInput.applicator = this.staff.applicator; 
staffInput.firstname= this.user.name;
staffInput.lastname = this.user.surname;
staffInput.username= this.user.userName;
staffInput.password = this.user.password ? this.user.password : '123456';       
staffInput.email= this.user.emailAddress;        
staffInput.mobile= this.user.phoneNumber;        
staffInput.title="xx";        
staffInput.initials= "xx";        
staffInput.fullname= this.user.userName;        
staffInput.deleted=false;
staffInput.started= this.staff.started;
staffInput.ended= this.staff.ended;

        this.saving = true;
        this._staffService
            .createOrEdit(staffInput)
            .pipe(
                finalize(() => {
                    this.saving = false;
                }),
            )
            .subscribe(() => {
                this.notify.info(this.l('SavedSuccessfully'));
                this.close();
                this.modalSave.emit(null);
            });
    }

    close(): void {
        this.active = false;
        this.userPasswordRepeat = '';
        this.modal.hide();
    }

    getAssignedRoleCount(): number {
        return _filter(this.roles, { isAssigned: true }).length;
    }

    getAssignedMemberedOrganizationUnitCount(): number {
        return this.memberedOrganizationUnits ? this.memberedOrganizationUnits.length : 0;
    }

    onOrganizationUnitTreeSelectionChanged(): void {
        let organizationUnits = this.organizationUnitTree.getSelectedOrganizations();
        this.memberedOrganizationUnits = _map(organizationUnits, (ou) => ou.code);
    }

    setRandomPasswordChange(event): void {
        if (this.passwordMeterInitialized && this.setRandomPassword) {
            this.passwordMeterInitialized = false;
            return;
        }

        setTimeout(() => {
            PasswordMeterComponent.bootstrap();
            this.passwordMeterInitialized = true;
        }, 0);
    }
}
