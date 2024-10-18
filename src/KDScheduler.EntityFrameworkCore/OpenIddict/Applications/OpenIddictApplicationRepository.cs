using Abp.Domain.Uow;
using Abp.EntityFrameworkCore;
using Abp.OpenIddict.EntityFrameworkCore.Applications;
using KDScheduler.EntityFrameworkCore;

namespace KDScheduler.OpenIddict.Applications
{
    public class OpenIddictApplicationRepository : EfCoreOpenIddictApplicationRepository<KDSchedulerDbContext>
    {
        public OpenIddictApplicationRepository(
            IDbContextProvider<KDSchedulerDbContext> dbContextProvider,
            IUnitOfWorkManager unitOfWorkManager) : base(dbContextProvider, unitOfWorkManager)
        {
        }
    }
}