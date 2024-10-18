using Abp.Modules;
using Abp.Reflection.Extensions;

namespace KDScheduler
{
    public class KDSchedulerClientModule : AbpModule
    {
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerClientModule).GetAssembly());
        }
    }
}
