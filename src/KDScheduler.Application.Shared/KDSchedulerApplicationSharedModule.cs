using Abp.Modules;
using Abp.Reflection.Extensions;

namespace KDScheduler
{
    [DependsOn(typeof(KDSchedulerCoreSharedModule))]
    public class KDSchedulerApplicationSharedModule : AbpModule
    {
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerApplicationSharedModule).GetAssembly());
        }
    }
}