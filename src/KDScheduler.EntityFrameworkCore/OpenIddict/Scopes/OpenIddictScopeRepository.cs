using Abp.Domain.Uow;
using Abp.EntityFrameworkCore;
using Abp.OpenIddict.EntityFrameworkCore.Scopes;
using KDScheduler.EntityFrameworkCore;

namespace KDScheduler.OpenIddict.Scopes
{
    public class OpenIddictScopeRepository : EfCoreOpenIddictScopeRepository<KDSchedulerDbContext>
    {
        public OpenIddictScopeRepository(
            IDbContextProvider<KDSchedulerDbContext> dbContextProvider,
            IUnitOfWorkManager unitOfWorkManager) : base(dbContextProvider, unitOfWorkManager)
        {
        }
    }
}