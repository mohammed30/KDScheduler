using Abp.Domain.Services;

namespace KDScheduler
{
    public abstract class KDSchedulerDomainServiceBase : DomainService
    {
        /* Add your common members for all your domain services. */

        protected KDSchedulerDomainServiceBase()
        {
            LocalizationSourceName = KDSchedulerConsts.LocalizationSourceName;
        }
    }
}
