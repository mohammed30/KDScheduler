using KDScheduler.Staff_holidays.Dtos;
using KDScheduler.Staff_holidays;
using KDScheduler.Staff_bankholidays.Dtos;
using KDScheduler.Staff_bankholidays;
using KDScheduler.Staffs.Dtos;
using KDScheduler.Staffs;
using KDScheduler.Site_note.Dtos;
using KDScheduler.Site_note;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Site_Contacts;
using KDScheduler.Sites.Dtos;
using KDScheduler.Sites;
using KDScheduler.Serials.Dtos;
using KDScheduler.Serials;
using KDScheduler.Reminder.Dtos;
using KDScheduler.Reminder;
using KDScheduler.Plot_service_deleteds.Dtos;
using KDScheduler.Plot_service_deleteds;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.Plot_services;
using KDScheduler.Plot_colour.Dtos;
using KDScheduler.Plot_colour;
using KDScheduler.Plots.Dtos;
using KDScheduler.Plots;
using KDScheduler.Maint_sub_services.Dtos;
using KDScheduler.Maint_sub_services;
using KDScheduler.Maint_services.Dtos;
using KDScheduler.Maint_services;
using KDScheduler.Jobs.Dtos;
using KDScheduler.Jobs;
using KDScheduler.House_services.Dtos;
using KDScheduler.House_services;
using KDScheduler.Houses.Dtos;
using KDScheduler.Houses;
using KDScheduler.Customers.Dtos;
using KDScheduler.Customers;
using KDScheduler.Colour.Dtos;
using KDScheduler.Colour;
using KDScheduler.Audits.Dtos;
using KDScheduler.Audits;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.Calloffs;
using Abp.Application.Editions;
using Abp.Application.Features;
using Abp.Auditing;
using Abp.Authorization;
using Abp.Authorization.Users;
using Abp.DynamicEntityProperties;
using Abp.EntityHistory;
using Abp.Extensions;
using Abp.Localization;
using Abp.Notifications;
using Abp.Organizations;
using Abp.UI.Inputs;
using Abp.Webhooks;
using AutoMapper;
using KDScheduler.Auditing.Dto;
using KDScheduler.Authorization.Accounts.Dto;
using KDScheduler.Authorization.Delegation;
using KDScheduler.Authorization.Permissions.Dto;
using KDScheduler.Authorization.Roles;
using KDScheduler.Authorization.Roles.Dto;
using KDScheduler.Authorization.Users;
using KDScheduler.Authorization.Users.Delegation.Dto;
using KDScheduler.Authorization.Users.Dto;
using KDScheduler.Authorization.Users.Importing.Dto;
using KDScheduler.Authorization.Users.Profile.Dto;
using KDScheduler.Chat;
using KDScheduler.Chat.Dto;
using KDScheduler.Common.Dto;
using KDScheduler.DynamicEntityProperties.Dto;
using KDScheduler.Editions;
using KDScheduler.Editions.Dto;
using KDScheduler.EntityChanges;
using KDScheduler.EntityChanges.Dto;
using KDScheduler.Friendships;
using KDScheduler.Friendships.Cache;
using KDScheduler.Friendships.Dto;
using KDScheduler.Localization.Dto;
using KDScheduler.MultiTenancy;
using KDScheduler.MultiTenancy.Dto;
using KDScheduler.MultiTenancy.HostDashboard.Dto;
using KDScheduler.MultiTenancy.Payments;
using KDScheduler.MultiTenancy.Payments.Dto;
using KDScheduler.Notifications.Dto;
using KDScheduler.Organizations.Dto;
using KDScheduler.Sessions.Dto;
using KDScheduler.WebHooks.Dto;

namespace KDScheduler
{
    internal static class CustomDtoMapper
    {
        public static void CreateMappings(IMapperConfigurationExpression configuration)
        {
            configuration.CreateMap<CreateOrEditStaff_holidayDto, Staff_holiday>().ReverseMap();
            configuration.CreateMap<Staff_holidayDto, Staff_holiday>().ReverseMap();
            configuration.CreateMap<CreateOrEditStaff_bankholidayDto, Staff_bankholiday>().ReverseMap();
            configuration.CreateMap<Staff_bankholidayDto, Staff_bankholiday>().ReverseMap();
            configuration.CreateMap<CreateOrEditStaffDto, Staff>().ReverseMap();
            configuration.CreateMap<StaffDto, Staff>().ReverseMap();
            configuration.CreateMap<CreateOrEditSite_notesDto, Site_notes>().ReverseMap();
            configuration.CreateMap<Site_notesDto, Site_notes>().ReverseMap();
            configuration.CreateMap<CreateOrEditSite_ContactDto, Site_Contact>().ReverseMap();
            configuration.CreateMap<Site_ContactDto, Site_Contact>().ReverseMap();
            configuration.CreateMap<CreateOrEditSiteDto, Site>().ReverseMap();
            configuration.CreateMap<SiteDto, Site>().ReverseMap();
            configuration.CreateMap<CreateOrEditSerialDto, Serial>().ReverseMap();
            configuration.CreateMap<SerialDto, Serial>().ReverseMap();
            configuration.CreateMap<CreateOrEditRemindersDto, Reminders>().ReverseMap();
            configuration.CreateMap<RemindersDto, Reminders>().ReverseMap();
            configuration.CreateMap<CreateOrEditPlot_service_deletedDto, Plot_service_deleted>().ReverseMap();
            configuration.CreateMap<Plot_service_deletedDto, Plot_service_deleted>().ReverseMap();
            configuration.CreateMap<CreateOrEditPlot_serviceDto, Plot_service>().ReverseMap();
            configuration.CreateMap<Plot_serviceDto, Plot_service>().ReverseMap();
            configuration.CreateMap<CreateOrEditPlot_coloursDto, Plot_colours>().ReverseMap();
            configuration.CreateMap<Plot_coloursDto, Plot_colours>().ReverseMap();
            configuration.CreateMap<CreateOrEditPlotDto, Plot>().ReverseMap();
            configuration.CreateMap<PlotDto, Plot>().ReverseMap();
            configuration.CreateMap<CreateOrEditMaint_sub_serviceDto, Maint_sub_service>().ReverseMap();
            configuration.CreateMap<Maint_sub_serviceDto, Maint_sub_service>().ReverseMap();
            configuration.CreateMap<CreateOrEditMaint_serviceDto, Maint_service>().ReverseMap();
            configuration.CreateMap<Maint_serviceDto, Maint_service>().ReverseMap();
            configuration.CreateMap<CreateOrEditJobDto, Job>().ReverseMap();
            configuration.CreateMap<JobDto, Job>().ReverseMap();
            configuration.CreateMap<CreateOrEditHouse_serviceDto, House_service>().ReverseMap();
            configuration.CreateMap<House_serviceDto, House_service>().ReverseMap();
            configuration.CreateMap<CreateOrEditHouseDto, House>().ReverseMap();
            configuration.CreateMap<HouseDto, House>().ReverseMap();
            configuration.CreateMap<CreateOrEditCustomerDto, Customer>().ReverseMap();
            configuration.CreateMap<CustomerDto, Customer>().ReverseMap();
            configuration.CreateMap<CreateOrEditColoursDto, Colours>().ReverseMap();
            configuration.CreateMap<ColoursDto, Colours>().ReverseMap();
            configuration.CreateMap<CreateOrEditAuditDto, Audit>().ReverseMap();
            configuration.CreateMap<AuditDto, Audit>().ReverseMap();
            configuration.CreateMap<CreateOrEditCalloffDto, Calloff>().ReverseMap();
            configuration.CreateMap<CalloffDto, Calloff>().ReverseMap();
            //Inputs
            configuration.CreateMap<CheckboxInputType, FeatureInputTypeDto>();
            configuration.CreateMap<SingleLineStringInputType, FeatureInputTypeDto>();
            configuration.CreateMap<ComboboxInputType, FeatureInputTypeDto>();
            configuration.CreateMap<IInputType, FeatureInputTypeDto>()
                .Include<CheckboxInputType, FeatureInputTypeDto>()
                .Include<SingleLineStringInputType, FeatureInputTypeDto>()
                .Include<ComboboxInputType, FeatureInputTypeDto>();
            configuration.CreateMap<StaticLocalizableComboboxItemSource, LocalizableComboboxItemSourceDto>();
            configuration.CreateMap<ILocalizableComboboxItemSource, LocalizableComboboxItemSourceDto>()
                .Include<StaticLocalizableComboboxItemSource, LocalizableComboboxItemSourceDto>();
            configuration.CreateMap<LocalizableComboboxItem, LocalizableComboboxItemDto>();
            configuration.CreateMap<ILocalizableComboboxItem, LocalizableComboboxItemDto>()
                .Include<LocalizableComboboxItem, LocalizableComboboxItemDto>();

            //Chat
            configuration.CreateMap<ChatMessage, ChatMessageDto>();
            configuration.CreateMap<ChatMessage, ChatMessageExportDto>();

            //Feature
            configuration.CreateMap<FlatFeatureSelectDto, Feature>().ReverseMap();
            configuration.CreateMap<Feature, FlatFeatureDto>();

            //Role
            configuration.CreateMap<RoleEditDto, Role>().ReverseMap();
            configuration.CreateMap<Role, RoleListDto>();
            configuration.CreateMap<UserRole, UserListRoleDto>();

            //Edition
            configuration.CreateMap<EditionEditDto, SubscribableEdition>().ReverseMap();
            configuration.CreateMap<EditionCreateDto, SubscribableEdition>();
            configuration.CreateMap<EditionSelectDto, SubscribableEdition>().ReverseMap();
            configuration.CreateMap<SubscribableEdition, EditionInfoDto>();

            configuration.CreateMap<Edition, EditionInfoDto>().Include<SubscribableEdition, EditionInfoDto>();

            configuration.CreateMap<SubscribableEdition, EditionListDto>();
            configuration.CreateMap<Edition, EditionEditDto>();
            configuration.CreateMap<Edition, SubscribableEdition>();
            configuration.CreateMap<Edition, EditionSelectDto>();

            //Payment
            configuration.CreateMap<SubscriptionPaymentDto, SubscriptionPayment>()
                .ReverseMap()
                .ForMember(dto => dto.TotalAmount, options => options.MapFrom(e => e.GetTotalAmount()));
            configuration.CreateMap<SubscriptionPaymentProductDto, SubscriptionPaymentProduct>().ReverseMap();
            configuration.CreateMap<SubscriptionPaymentListDto, SubscriptionPayment>().ReverseMap();
            configuration.CreateMap<SubscriptionPayment, SubscriptionPaymentInfoDto>();

            //Permission
            configuration.CreateMap<Permission, FlatPermissionDto>();
            configuration.CreateMap<Permission, FlatPermissionWithLevelDto>();

            //Language
            configuration.CreateMap<ApplicationLanguage, ApplicationLanguageEditDto>();
            configuration.CreateMap<ApplicationLanguage, ApplicationLanguageListDto>();
            configuration.CreateMap<NotificationDefinition, NotificationSubscriptionWithDisplayNameDto>();
            configuration.CreateMap<ApplicationLanguage, ApplicationLanguageEditDto>()
                .ForMember(ldto => ldto.IsEnabled, options => options.MapFrom(l => !l.IsDisabled));

            //Tenant
            configuration.CreateMap<Tenant, RecentTenant>();
            configuration.CreateMap<Tenant, TenantLoginInfoDto>();
            configuration.CreateMap<Tenant, TenantListDto>();
            configuration.CreateMap<TenantEditDto, Tenant>().ReverseMap();
            configuration.CreateMap<CurrentTenantInfoDto, Tenant>().ReverseMap();

            //User
            configuration.CreateMap<User, UserEditDto>()
                .ForMember(dto => dto.Password, options => options.Ignore())
                .ReverseMap()
                .ForMember(user => user.Password, options => options.Ignore());
            configuration.CreateMap<User, UserLoginInfoDto>();
            configuration.CreateMap<User, UserListDto>();
            configuration.CreateMap<User, ChatUserDto>();
            configuration.CreateMap<User, OrganizationUnitUserListDto>();
            configuration.CreateMap<Role, OrganizationUnitRoleListDto>();
            configuration.CreateMap<CurrentUserProfileEditDto, User>().ReverseMap();
            configuration.CreateMap<UserLoginAttemptDto, UserLoginAttempt>().ReverseMap();
            configuration.CreateMap<ImportUserDto, User>().ForMember(x => x.Roles, options => options.Ignore());
            configuration.CreateMap<User, FindUsersOutputDto>();
            configuration.CreateMap<User, FindOrganizationUnitUsersOutputDto>();

            //AuditLog
            configuration.CreateMap<AuditLog, AuditLogListDto>();

            //EntityChanges
            configuration.CreateMap<EntityChange, EntityChangeListDto>();
            configuration.CreateMap<EntityChange, EntityAndPropertyChangeListDto>();
            configuration.CreateMap<EntityPropertyChange, EntityPropertyChangeDto>();
            configuration.CreateMap<EntityChangePropertyAndUser, EntityChangeListDto>();

            //Friendship
            configuration.CreateMap<Friendship, FriendDto>();
            configuration.CreateMap<FriendCacheItem, FriendDto>();

            //OrganizationUnit
            configuration.CreateMap<OrganizationUnit, OrganizationUnitDto>();

            //Webhooks
            configuration.CreateMap<WebhookSubscription, GetAllSubscriptionsOutput>();
            configuration.CreateMap<WebhookSendAttempt, GetAllSendAttemptsOutput>()
                .ForMember(webhookSendAttemptListDto => webhookSendAttemptListDto.WebhookName,
                    options => options.MapFrom(l => l.WebhookEvent.WebhookName))
                .ForMember(webhookSendAttemptListDto => webhookSendAttemptListDto.Data,
                    options => options.MapFrom(l => l.WebhookEvent.Data));

            configuration.CreateMap<WebhookSendAttempt, GetAllSendAttemptsOfWebhookEventOutput>();

            configuration.CreateMap<DynamicProperty, DynamicPropertyDto>().ReverseMap();
            configuration.CreateMap<DynamicPropertyValue, DynamicPropertyValueDto>().ReverseMap();
            configuration.CreateMap<DynamicEntityProperty, DynamicEntityPropertyDto>()
                .ForMember(dto => dto.DynamicPropertyName,
                    options => options.MapFrom(entity =>
                        entity.DynamicProperty.DisplayName.IsNullOrEmpty()
                            ? entity.DynamicProperty.PropertyName
                            : entity.DynamicProperty.DisplayName));
            configuration.CreateMap<DynamicEntityPropertyDto, DynamicEntityProperty>();

            configuration.CreateMap<DynamicEntityPropertyValue, DynamicEntityPropertyValueDto>().ReverseMap();

            //User Delegations
            configuration.CreateMap<CreateUserDelegationDto, UserDelegation>();

            /* ADD YOUR OWN CUSTOM AUTOMAPPER MAPPINGS HERE */
        }
    }
}