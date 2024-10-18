using Abp.AutoMapper;
using Abp.Modules;
using Abp.Reflection.Extensions;
using KDScheduler.Authorization;

namespace KDScheduler
{
    /// <summary>
    /// Application layer module of the application.
    /// </summary>
    [DependsOn(
        typeof(KDSchedulerApplicationSharedModule),
        typeof(KDSchedulerCoreModule)
        )]
    public class KDSchedulerApplicationModule : AbpModule
    {
        public override void PreInitialize()
        {
            //Adding authorization providers
            Configuration.Authorization.Providers.Add<AppAuthorizationProvider>();

            //Adding custom AutoMapper configuration
            Configuration.Modules.AbpAutoMapper().Configurators.Add(CustomDtoMapper.CreateMappings);
        }

        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerApplicationModule).GetAssembly());
        }
    }
}