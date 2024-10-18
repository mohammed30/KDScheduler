using Abp.Zero.Ldap.Authentication;
using Abp.Zero.Ldap.Configuration;
using KDScheduler.Authorization.Users;
using KDScheduler.MultiTenancy;

namespace KDScheduler.Authorization.Ldap
{
    public class AppLdapAuthenticationSource : LdapAuthenticationSource<Tenant, User>
    {
        public AppLdapAuthenticationSource(ILdapSettings settings, IAbpZeroLdapModuleConfig ldapModuleConfig)
            : base(settings, ldapModuleConfig)
        {
        }
    }
}