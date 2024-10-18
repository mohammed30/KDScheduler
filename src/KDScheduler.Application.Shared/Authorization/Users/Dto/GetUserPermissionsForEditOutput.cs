using System.Collections.Generic;
using KDScheduler.Authorization.Permissions.Dto;

namespace KDScheduler.Authorization.Users.Dto
{
    public class GetUserPermissionsForEditOutput
    {
        public List<FlatPermissionDto> Permissions { get; set; }

        public List<string> GrantedPermissionNames { get; set; }
    }
}