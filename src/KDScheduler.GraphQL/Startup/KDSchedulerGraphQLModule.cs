using Abp.AutoMapper;
using Abp.Modules;
using Abp.Reflection.Extensions;

namespace KDScheduler.Startup
{
    [DependsOn(typeof(KDSchedulerCoreModule))]
    public class KDSchedulerGraphQLModule : AbpModule
    {
        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerGraphQLModule).GetAssembly());
        }

        public override void PreInitialize()
        {
            base.PreInitialize();

            //Adding custom AutoMapper configuration
            Configuration.Modules.AbpAutoMapper().Configurators.Add(CustomDtoMapper.CreateMappings);
        }
    }
}