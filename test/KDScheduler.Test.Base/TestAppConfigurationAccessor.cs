using Abp.Dependency;
using Abp.Reflection.Extensions;
using Microsoft.Extensions.Configuration;
using KDScheduler.Configuration;

namespace KDScheduler.Test.Base
{
    public class TestAppConfigurationAccessor : IAppConfigurationAccessor, ISingletonDependency
    {
        public IConfigurationRoot Configuration { get; }

        public TestAppConfigurationAccessor()
        {
            Configuration = AppConfigurations.Get(
                typeof(KDSchedulerTestBaseModule).GetAssembly().GetDirectoryPathOrNull()
            );
        }
    }
}
