using Abp.Authorization;
using Abp.Configuration.Startup;
using Abp.Localization;
using Abp.MultiTenancy;

namespace KDScheduler.Authorization
{
    /// <summary>
    /// Application's authorization provider.
    /// Defines permissions for the application.
    /// See <see cref="AppPermissions"/> for all permission names.
    /// </summary>
    public class AppAuthorizationProvider : AuthorizationProvider
    {
        private readonly bool _isMultiTenancyEnabled;

        public AppAuthorizationProvider(bool isMultiTenancyEnabled)
        {
            _isMultiTenancyEnabled = isMultiTenancyEnabled;
        }

        public AppAuthorizationProvider(IMultiTenancyConfig multiTenancyConfig)
        {
            _isMultiTenancyEnabled = multiTenancyConfig.IsEnabled;
        }

        public override void SetPermissions(IPermissionDefinitionContext context)
        {
            //COMMON PERMISSIONS (FOR BOTH OF TENANTS AND HOST)

            var pages =
                context.GetPermissionOrNull(AppPermissions.Pages)
                ?? context.CreatePermission(AppPermissions.Pages, L("Pages"));

            var staff_holiday = pages.CreateChildPermission(
                AppPermissions.Pages_Staff_holiday,
                L("Staff_holiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_holiday.CreateChildPermission(
                AppPermissions.Pages_Staff_holiday_Create,
                L("CreateNewStaff_holiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_holiday.CreateChildPermission(
                AppPermissions.Pages_Staff_holiday_Edit,
                L("EditStaff_holiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_holiday.CreateChildPermission(
                AppPermissions.Pages_Staff_holiday_Delete,
                L("DeleteStaff_holiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var staff_bankholiday = pages.CreateChildPermission(
                AppPermissions.Pages_Staff_bankholiday,
                L("Staff_bankholiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_bankholiday.CreateChildPermission(
                AppPermissions.Pages_Staff_bankholiday_Create,
                L("CreateNewStaff_bankholiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_bankholiday.CreateChildPermission(
                AppPermissions.Pages_Staff_bankholiday_Edit,
                L("EditStaff_bankholiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff_bankholiday.CreateChildPermission(
                AppPermissions.Pages_Staff_bankholiday_Delete,
                L("DeleteStaff_bankholiday"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var staff = pages.CreateChildPermission(
                AppPermissions.Pages_Staff,
                L("Staff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff.CreateChildPermission(
                AppPermissions.Pages_Staff_Create,
                L("CreateNewStaff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff.CreateChildPermission(
                AppPermissions.Pages_Staff_Edit,
                L("EditStaff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            staff.CreateChildPermission(
                AppPermissions.Pages_Staff_Delete,
                L("DeleteStaff"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var site_notes = pages.CreateChildPermission(
                AppPermissions.Pages_Site_notes,
                L("Site_notes"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_notes.CreateChildPermission(
                AppPermissions.Pages_Site_notes_Create,
                L("CreateNewSite_notes"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_notes.CreateChildPermission(
                AppPermissions.Pages_Site_notes_Edit,
                L("EditSite_notes"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_notes.CreateChildPermission(
                AppPermissions.Pages_Site_notes_Delete,
                L("DeleteSite_notes"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var site_Contact = pages.CreateChildPermission(
                AppPermissions.Pages_Site_Contact,
                L("Site_Contact"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_Contact.CreateChildPermission(
                AppPermissions.Pages_Site_Contact_Create,
                L("CreateNewSite_Contact"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_Contact.CreateChildPermission(
                AppPermissions.Pages_Site_Contact_Edit,
                L("EditSite_Contact"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site_Contact.CreateChildPermission(
                AppPermissions.Pages_Site_Contact_Delete,
                L("DeleteSite_Contact"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var site = pages.CreateChildPermission(
                AppPermissions.Pages_Site,
                L("Site"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site.CreateChildPermission(
                AppPermissions.Pages_Site_Create,
                L("CreateNewSite"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site.CreateChildPermission(
                AppPermissions.Pages_Site_Edit,
                L("EditSite"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            site.CreateChildPermission(
                AppPermissions.Pages_Site_Delete,
                L("DeleteSite"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var serial = pages.CreateChildPermission(
                AppPermissions.Pages_Serial,
                L("Serial"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            serial.CreateChildPermission(
                AppPermissions.Pages_Serial_Create,
                L("CreateNewSerial"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            serial.CreateChildPermission(
                AppPermissions.Pages_Serial_Edit,
                L("EditSerial"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            serial.CreateChildPermission(
                AppPermissions.Pages_Serial_Delete,
                L("DeleteSerial"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var reminders = pages.CreateChildPermission(
                AppPermissions.Pages_Reminders,
                L("Reminders"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            reminders.CreateChildPermission(
                AppPermissions.Pages_Reminders_Create,
                L("CreateNewReminders"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            reminders.CreateChildPermission(
                AppPermissions.Pages_Reminders_Edit,
                L("EditReminders"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            reminders.CreateChildPermission(
                AppPermissions.Pages_Reminders_Delete,
                L("DeleteReminders"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var plot_service_deleted = pages.CreateChildPermission(
                AppPermissions.Pages_Plot_service_deleted,
                L("Plot_service_deleted"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service_deleted.CreateChildPermission(
                AppPermissions.Pages_Plot_service_deleted_Create,
                L("CreateNewPlot_service_deleted"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service_deleted.CreateChildPermission(
                AppPermissions.Pages_Plot_service_deleted_Edit,
                L("EditPlot_service_deleted"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service_deleted.CreateChildPermission(
                AppPermissions.Pages_Plot_service_deleted_Delete,
                L("DeletePlot_service_deleted"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var plot_service = pages.CreateChildPermission(
                AppPermissions.Pages_Plot_service,
                L("Plot_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service.CreateChildPermission(
                AppPermissions.Pages_Plot_service_Create,
                L("CreateNewPlot_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service.CreateChildPermission(
                AppPermissions.Pages_Plot_service_Edit,
                L("EditPlot_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_service.CreateChildPermission(
                AppPermissions.Pages_Plot_service_Delete,
                L("DeletePlot_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var plot_colours = pages.CreateChildPermission(
                AppPermissions.Pages_Plot_colours,
                L("Plot_colours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_colours.CreateChildPermission(
                AppPermissions.Pages_Plot_colours_Create,
                L("CreateNewPlot_colours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_colours.CreateChildPermission(
                AppPermissions.Pages_Plot_colours_Edit,
                L("EditPlot_colours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot_colours.CreateChildPermission(
                AppPermissions.Pages_Plot_colours_Delete,
                L("DeletePlot_colours"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var plot = pages.CreateChildPermission(
                AppPermissions.Pages_Plot,
                L("Plot"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot.CreateChildPermission(
                AppPermissions.Pages_Plot_Create,
                L("CreateNewPlot"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot.CreateChildPermission(
                AppPermissions.Pages_Plot_Edit,
                L("EditPlot"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            plot.CreateChildPermission(
                AppPermissions.Pages_Plot_Delete,
                L("DeletePlot"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var maint_sub_service = pages.CreateChildPermission(
                AppPermissions.Pages_Maint_sub_service,
                L("Maint_sub_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_sub_service.CreateChildPermission(
                AppPermissions.Pages_Maint_sub_service_Create,
                L("CreateNewMaint_sub_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_sub_service.CreateChildPermission(
                AppPermissions.Pages_Maint_sub_service_Edit,
                L("EditMaint_sub_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_sub_service.CreateChildPermission(
                AppPermissions.Pages_Maint_sub_service_Delete,
                L("DeleteMaint_sub_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var maint_service = pages.CreateChildPermission(
                AppPermissions.Pages_Maint_service,
                L("Maint_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_service.CreateChildPermission(
                AppPermissions.Pages_Maint_service_Create,
                L("CreateNewMaint_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_service.CreateChildPermission(
                AppPermissions.Pages_Maint_service_Edit,
                L("EditMaint_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            maint_service.CreateChildPermission(
                AppPermissions.Pages_Maint_service_Delete,
                L("DeleteMaint_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var job = pages.CreateChildPermission(
                AppPermissions.Pages_Job,
                L("Job"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            job.CreateChildPermission(
                AppPermissions.Pages_Job_Create,
                L("CreateNewJob"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            job.CreateChildPermission(
                AppPermissions.Pages_Job_Edit,
                L("EditJob"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            job.CreateChildPermission(
                AppPermissions.Pages_Job_Delete,
                L("DeleteJob"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var house_service = pages.CreateChildPermission(
                AppPermissions.Pages_House_service,
                L("House_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house_service.CreateChildPermission(
                AppPermissions.Pages_House_service_Create,
                L("CreateNewHouse_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house_service.CreateChildPermission(
                AppPermissions.Pages_House_service_Edit,
                L("EditHouse_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house_service.CreateChildPermission(
                AppPermissions.Pages_House_service_Delete,
                L("DeleteHouse_service"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var house = pages.CreateChildPermission(
                AppPermissions.Pages_House,
                L("House"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house.CreateChildPermission(
                AppPermissions.Pages_House_Create,
                L("CreateNewHouse"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house.CreateChildPermission(
                AppPermissions.Pages_House_Edit,
                L("EditHouse"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            house.CreateChildPermission(
                AppPermissions.Pages_House_Delete,
                L("DeleteHouse"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var customer = pages.CreateChildPermission(
                AppPermissions.Pages_Customer,
                L("Customer"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            customer.CreateChildPermission(
                AppPermissions.Pages_Customer_Create,
                L("CreateNewCustomer"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            customer.CreateChildPermission(
                AppPermissions.Pages_Customer_Edit,
                L("EditCustomer"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            customer.CreateChildPermission(
                AppPermissions.Pages_Customer_Delete,
                L("DeleteCustomer"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var colours = pages.CreateChildPermission(
                AppPermissions.Pages_Colours,
                L("Colours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            colours.CreateChildPermission(
                AppPermissions.Pages_Colours_Create,
                L("CreateNewColours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            colours.CreateChildPermission(
                AppPermissions.Pages_Colours_Edit,
                L("EditColours"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            colours.CreateChildPermission(
                AppPermissions.Pages_Colours_Delete,
                L("DeleteColours"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var audit = pages.CreateChildPermission(
                AppPermissions.Pages_Audit,
                L("Audit"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            audit.CreateChildPermission(
                AppPermissions.Pages_Audit_Create,
                L("CreateNewAudit"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            audit.CreateChildPermission(
                AppPermissions.Pages_Audit_Edit,
                L("EditAudit"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            audit.CreateChildPermission(
                AppPermissions.Pages_Audit_Delete,
                L("DeleteAudit"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            var calloff = pages.CreateChildPermission(
                AppPermissions.Pages_Calloff,
                L("Calloff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            calloff.CreateChildPermission(
                AppPermissions.Pages_Calloff_Create,
                L("CreateNewCalloff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            calloff.CreateChildPermission(
                AppPermissions.Pages_Calloff_Edit,
                L("EditCalloff"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            calloff.CreateChildPermission(
                AppPermissions.Pages_Calloff_Delete,
                L("DeleteCalloff"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            pages.CreateChildPermission(
                AppPermissions.Pages_DemoUiComponents,
                L("DemoUiComponents")
            );

            var administration = pages.CreateChildPermission(
                AppPermissions.Pages_Administration,
                L("Administration")
            );

            var roles = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Roles,
                L("Roles")
            );
            roles.CreateChildPermission(
                AppPermissions.Pages_Administration_Roles_Create,
                L("CreatingNewRole")
            );
            roles.CreateChildPermission(
                AppPermissions.Pages_Administration_Roles_Edit,
                L("EditingRole")
            );
            roles.CreateChildPermission(
                AppPermissions.Pages_Administration_Roles_Delete,
                L("DeletingRole")
            );

            var users = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Users,
                L("Users")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_Create,
                L("CreatingNewUser")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_Edit,
                L("EditingUser")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_Delete,
                L("DeletingUser")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_ChangePermissions,
                L("ChangingPermissions")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_Impersonation,
                L("LoginForUsers")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_Unlock,
                L("Unlock")
            );
            users.CreateChildPermission(
                AppPermissions.Pages_Administration_Users_ChangeProfilePicture,
                L("UpdateUsersProfilePicture")
            );

            var languages = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages,
                L("Languages")
            );
            languages.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages_Create,
                L("CreatingNewLanguage"),
                multiTenancySides: _isMultiTenancyEnabled
                    ? MultiTenancySides.Host
                    : MultiTenancySides.Tenant
            );
            languages.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages_Edit,
                L("EditingLanguage"),
                multiTenancySides: _isMultiTenancyEnabled
                    ? MultiTenancySides.Host
                    : MultiTenancySides.Tenant
            );
            languages.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages_Delete,
                L("DeletingLanguages"),
                multiTenancySides: _isMultiTenancyEnabled
                    ? MultiTenancySides.Host
                    : MultiTenancySides.Tenant
            );
            languages.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages_ChangeTexts,
                L("ChangingTexts")
            );
            languages.CreateChildPermission(
                AppPermissions.Pages_Administration_Languages_ChangeDefaultLanguage,
                L("ChangeDefaultLanguage")
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_AuditLogs,
                L("AuditLogs")
            );

            var organizationUnits = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_OrganizationUnits,
                L("OrganizationUnits")
            );
            organizationUnits.CreateChildPermission(
                AppPermissions.Pages_Administration_OrganizationUnits_ManageOrganizationTree,
                L("ManagingOrganizationTree")
            );
            organizationUnits.CreateChildPermission(
                AppPermissions.Pages_Administration_OrganizationUnits_ManageMembers,
                L("ManagingMembers")
            );
            organizationUnits.CreateChildPermission(
                AppPermissions.Pages_Administration_OrganizationUnits_ManageRoles,
                L("ManagingRoles")
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_UiCustomization,
                L("VisualSettings")
            );

            var webhooks = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_WebhookSubscription,
                L("Webhooks")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_WebhookSubscription_Create,
                L("CreatingWebhooks")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_WebhookSubscription_Edit,
                L("EditingWebhooks")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_WebhookSubscription_ChangeActivity,
                L("ChangingWebhookActivity")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_WebhookSubscription_Detail,
                L("DetailingSubscription")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_Webhook_ListSendAttempts,
                L("ListingSendAttempts")
            );
            webhooks.CreateChildPermission(
                AppPermissions.Pages_Administration_Webhook_ResendWebhook,
                L("ResendingWebhook")
            );

            var dynamicProperties = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicProperties,
                L("DynamicProperties")
            );
            dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicProperties_Create,
                L("CreatingDynamicProperties")
            );
            dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicProperties_Edit,
                L("EditingDynamicProperties")
            );
            dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicProperties_Delete,
                L("DeletingDynamicProperties")
            );

            var dynamicPropertyValues = dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicPropertyValue,
                L("DynamicPropertyValue")
            );
            dynamicPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicPropertyValue_Create,
                L("CreatingDynamicPropertyValue")
            );
            dynamicPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicPropertyValue_Edit,
                L("EditingDynamicPropertyValue")
            );
            dynamicPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicPropertyValue_Delete,
                L("DeletingDynamicPropertyValue")
            );

            var dynamicEntityProperties = dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityProperties,
                L("DynamicEntityProperties")
            );
            dynamicEntityProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityProperties_Create,
                L("CreatingDynamicEntityProperties")
            );
            dynamicEntityProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityProperties_Edit,
                L("EditingDynamicEntityProperties")
            );
            dynamicEntityProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityProperties_Delete,
                L("DeletingDynamicEntityProperties")
            );

            var dynamicEntityPropertyValues = dynamicProperties.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityPropertyValue,
                L("EntityDynamicPropertyValue")
            );
            dynamicEntityPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityPropertyValue_Create,
                L("CreatingDynamicEntityPropertyValue")
            );
            dynamicEntityPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityPropertyValue_Edit,
                L("EditingDynamicEntityPropertyValue")
            );
            dynamicEntityPropertyValues.CreateChildPermission(
                AppPermissions.Pages_Administration_DynamicEntityPropertyValue_Delete,
                L("DeletingDynamicEntityPropertyValue")
            );

            var massNotification = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_MassNotification,
                L("MassNotifications")
            );
            massNotification.CreateChildPermission(
                AppPermissions.Pages_Administration_MassNotification_Create,
                L("MassNotificationCreate")
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_EntityChanges_FullHistory,
                L("EntityChanges_FullHistory")
            );

            //TENANT-SPECIFIC PERMISSIONS

            pages.CreateChildPermission(
                AppPermissions.Pages_Tenant_Dashboard,
                L("Dashboard"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Tenant_Settings,
                L("Settings"),
                multiTenancySides: MultiTenancySides.Tenant
            );
            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Tenant_SubscriptionManagement,
                L("Subscription"),
                multiTenancySides: MultiTenancySides.Tenant
            );

            //HOST-SPECIFIC PERMISSIONS

            var editions = pages.CreateChildPermission(
                AppPermissions.Pages_Editions,
                L("Editions"),
                multiTenancySides: MultiTenancySides.Host
            );
            editions.CreateChildPermission(
                AppPermissions.Pages_Editions_Create,
                L("CreatingNewEdition"),
                multiTenancySides: MultiTenancySides.Host
            );
            editions.CreateChildPermission(
                AppPermissions.Pages_Editions_Edit,
                L("EditingEdition"),
                multiTenancySides: MultiTenancySides.Host
            );
            editions.CreateChildPermission(
                AppPermissions.Pages_Editions_Delete,
                L("DeletingEdition"),
                multiTenancySides: MultiTenancySides.Host
            );
            editions.CreateChildPermission(
                AppPermissions.Pages_Editions_MoveTenantsToAnotherEdition,
                L("MoveTenantsToAnotherEdition"),
                multiTenancySides: MultiTenancySides.Host
            );

            var tenants = pages.CreateChildPermission(
                AppPermissions.Pages_Tenants,
                L("Tenants"),
                multiTenancySides: MultiTenancySides.Host
            );
            tenants.CreateChildPermission(
                AppPermissions.Pages_Tenants_Create,
                L("CreatingNewTenant"),
                multiTenancySides: MultiTenancySides.Host
            );
            tenants.CreateChildPermission(
                AppPermissions.Pages_Tenants_Edit,
                L("EditingTenant"),
                multiTenancySides: MultiTenancySides.Host
            );
            tenants.CreateChildPermission(
                AppPermissions.Pages_Tenants_ChangeFeatures,
                L("ChangingFeatures"),
                multiTenancySides: MultiTenancySides.Host
            );
            tenants.CreateChildPermission(
                AppPermissions.Pages_Tenants_Delete,
                L("DeletingTenant"),
                multiTenancySides: MultiTenancySides.Host
            );
            tenants.CreateChildPermission(
                AppPermissions.Pages_Tenants_Impersonation,
                L("LoginForTenants"),
                multiTenancySides: MultiTenancySides.Host
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Host_Settings,
                L("Settings"),
                multiTenancySides: MultiTenancySides.Host
            );

            var maintenance = administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Host_Maintenance,
                L("Maintenance"),
                multiTenancySides: _isMultiTenancyEnabled
                    ? MultiTenancySides.Host
                    : MultiTenancySides.Tenant
            );
            maintenance.CreateChildPermission(
                AppPermissions.Pages_Administration_NewVersion_Create,
                L("SendNewVersionNotification")
            );

            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_HangfireDashboard,
                L("HangfireDashboard"),
                multiTenancySides: _isMultiTenancyEnabled
                    ? MultiTenancySides.Host
                    : MultiTenancySides.Tenant
            );
            administration.CreateChildPermission(
                AppPermissions.Pages_Administration_Host_Dashboard,
                L("Dashboard"),
                multiTenancySides: MultiTenancySides.Host
            );
        }

        private static ILocalizableString L(string name)
        {
            return new LocalizableString(name, KDSchedulerConsts.LocalizationSourceName);
        }
    }
}
