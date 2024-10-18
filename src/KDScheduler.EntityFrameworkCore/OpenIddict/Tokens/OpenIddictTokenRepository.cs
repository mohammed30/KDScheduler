using Abp.Domain.Uow;
using Abp.EntityFrameworkCore;
using Abp.OpenIddict.EntityFrameworkCore.Tokens;
using KDScheduler.EntityFrameworkCore;

namespace KDScheduler.OpenIddict.Tokens
{
    public class OpenIddictTokenRepository : EfCoreOpenIddictTokenRepository<KDSchedulerDbContext>
    {
        public OpenIddictTokenRepository(
            IDbContextProvider<KDSchedulerDbContext> dbContextProvider,
            IUnitOfWorkManager unitOfWorkManager) : base(dbContextProvider, unitOfWorkManager)
        {
        }
    }
}