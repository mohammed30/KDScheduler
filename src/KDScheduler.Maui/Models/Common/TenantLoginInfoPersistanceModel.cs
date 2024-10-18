using Abp.Application.Services.Dto;
using Abp.AutoMapper;
using KDScheduler.Sessions.Dto;

namespace KDScheduler.Maui.Models.Common
{
    [AutoMapFrom(typeof(TenantLoginInfoDto)),
     AutoMapTo(typeof(TenantLoginInfoDto))]
    public class TenantLoginInfoPersistanceModel : EntityDto
    {
        public string TenancyName { get; set; }

        public string Name { get; set; }
    }
}