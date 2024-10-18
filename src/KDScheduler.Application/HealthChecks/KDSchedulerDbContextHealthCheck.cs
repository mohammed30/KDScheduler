using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using KDScheduler.EntityFrameworkCore;

namespace KDScheduler.HealthChecks
{
    public class KDSchedulerDbContextHealthCheck : IHealthCheck
    {
        private readonly DatabaseCheckHelper _checkHelper;

        public KDSchedulerDbContextHealthCheck(DatabaseCheckHelper checkHelper)
        {
            _checkHelper = checkHelper;
        }

        public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = new CancellationToken())
        {
            if (_checkHelper.Exist("db"))
            {
                return Task.FromResult(HealthCheckResult.Healthy("KDSchedulerDbContext connected to database."));
            }

            return Task.FromResult(HealthCheckResult.Unhealthy("KDSchedulerDbContext could not connect to database"));
        }
    }
}
