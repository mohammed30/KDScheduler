using Abp.AspNetCore.Mvc.ViewComponents;

namespace KDScheduler.Web.Public.Views
{
    public abstract class KDSchedulerViewComponent : AbpViewComponent
    {
        protected KDSchedulerViewComponent()
        {
            LocalizationSourceName = KDSchedulerConsts.LocalizationSourceName;
        }
    }
}