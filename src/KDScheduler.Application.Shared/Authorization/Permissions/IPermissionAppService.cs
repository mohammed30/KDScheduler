using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Authorization.Permissions.Dto;

namespace KDScheduler.Authorization.Permissions
{
    public interface IPermissionAppService : IApplicationService
    {
        ListResultDto<FlatPermissionWithLevelDto> GetAllPermissions();
    }
}
