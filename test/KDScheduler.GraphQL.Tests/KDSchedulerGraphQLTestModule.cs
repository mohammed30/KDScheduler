using Abp.Modules;
using Abp.Reflection.Extensions;
using Castle.Windsor.MsDependencyInjection;
using Microsoft.Extensions.DependencyInjection;
using KDScheduler.Configure;
using KDScheduler.Startup;
using KDScheduler.Test.Base;

namespace KDScheduler.GraphQL.Tests
{
    [DependsOn(
        typeof(KDSchedulerGraphQLModule),
        typeof(KDSchedulerTestBaseModule))]
    public class KDSchedulerGraphQLTestModule : AbpModule
    {
        public override void PreInitialize()
        {
            IServiceCollection services = new ServiceCollection();
            
            services.AddAndConfigureGraphQL();

            WindsorRegistrationHelper.CreateServiceProvider(IocManager.IocContainer, services);
        }

        public override void Initialize()
        {
            IocManager.RegisterAssemblyByConvention(typeof(KDSchedulerGraphQLTestModule).GetAssembly());
        }
    }
}