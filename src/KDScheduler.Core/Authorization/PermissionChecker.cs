using Abp.Authorization;
using KDScheduler.Authorization.Roles;
using KDScheduler.Authorization.Users;

namespace KDScheduler.Authorization
{
    public class PermissionChecker : PermissionChecker<Role, User>
    {
        public PermissionChecker(UserManager userManager)
            : base(userManager)
        {

        }
    }
}
