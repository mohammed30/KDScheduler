using Abp.AspNetCore.Mvc.Views;

namespace KDScheduler.Web.Views
{
    public abstract class KDSchedulerRazorPage<TModel> : AbpRazorPage<TModel>
    {
        protected KDSchedulerRazorPage()
        {
            LocalizationSourceName = KDSchedulerConsts.LocalizationSourceName;
        }
    }
}
