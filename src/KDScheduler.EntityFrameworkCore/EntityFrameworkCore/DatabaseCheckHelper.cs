using Abp.Dependency;
using Abp.Domain.Uow;
using Abp.EntityFrameworkCore;
using Abp.Extensions;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.EntityFrameworkCore;

public class DatabaseCheckHelper(
    IDbContextProvider<KDSchedulerDbContext> dbContextProvider,
    IUnitOfWorkManager unitOfWorkManager
    ) : ITransientDependency
{
    private readonly IDbContextProvider<KDSchedulerDbContext> _dbContextProvider = dbContextProvider;
    private readonly IUnitOfWorkManager _unitOfWorkManager = unitOfWorkManager;

    public bool Exist(string connectionString)
    {
        if (connectionString.IsNullOrEmpty())
        {
            //connectionString is null for unit tests
            return true;
        }

        try
        {
            using var uow = _unitOfWorkManager.Begin();
            // Switching to host is necessary for single tenant mode.
            using (_unitOfWorkManager.Current.SetTenantId(null))
            {
                _dbContextProvider.GetDbContext().Database.OpenConnection();
                uow.Complete();
            }
        }
        catch
        {
            return false;
        }

        return true;
    }
}
