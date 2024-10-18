using Abp.Modules;
using Abp.Reflection.Extensions;

namespace KDScheduler
{
    public class KDSchedulerCoreSharedModule : AbpModule
    {
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerCoreSharedModule).GetAssembly());
        }
    }
}