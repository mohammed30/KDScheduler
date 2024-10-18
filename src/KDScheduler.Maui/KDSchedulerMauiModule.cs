using Abp.AutoMapper;
using Abp.Configuration.Startup;
using Abp.Modules;
using Abp.Reflection.Extensions;
using KDScheduler.ApiClient;
using KDScheduler.Maui.Core;

namespace KDScheduler.Maui
{
    [DependsOn(typeof(KDSchedulerClientModule), typeof(AbpAutoMapperModule))]
    public class KDSchedulerMauiModule : AbpModule
    {
        public override void PreInitialize()
        {
            Configuration.Localization.IsEnabled = false;
            Configuration.BackgroundJobs.IsJobExecutionEnabled = false;

            Configuration.ReplaceService<IApplicationContext, MauiApplicationContext>();
        }

        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerMauiModule).GetAssembly());
        }
    }
}