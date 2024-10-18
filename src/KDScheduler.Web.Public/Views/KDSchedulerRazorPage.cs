using Abp.AspNetCore.Mvc.Views;
using Abp.Runtime.Session;
using Microsoft.AspNetCore.Mvc.Razor.Internal;

namespace KDScheduler.Web.Public.Views
{
    public abstract class KDSchedulerRazorPage<TModel> : AbpRazorPage<TModel>
    {
        [RazorInject]
        public IAbpSession AbpSession { get; set; }

        protected KDSchedulerRazorPage()
        {
            LocalizationSourceName = KDSchedulerConsts.LocalizationSourceName;
        }
    }
}
