using Abp.Auditing;
using KDScheduler.Configuration.Dto;

namespace KDScheduler.Configuration.Tenants.Dto
{
    public class TenantEmailSettingsEditDto : EmailSettingsEditDto
    {
        public bool UseHostDefaultEmailSettings { get; set; }
    }
}