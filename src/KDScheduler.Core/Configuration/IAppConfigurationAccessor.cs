using Microsoft.Extensions.Configuration;

namespace KDScheduler.Configuration
{
    public interface IAppConfigurationAccessor
    {
        IConfigurationRoot Configuration { get; }
    }
}
