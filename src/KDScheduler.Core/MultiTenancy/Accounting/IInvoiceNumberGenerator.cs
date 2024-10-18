using System.Threading.Tasks;
using Abp.Dependency;

namespace KDScheduler.MultiTenancy.Accounting
{
    public interface IInvoiceNumberGenerator : ITransientDependency
    {
        Task<string> GetNewInvoiceNumber();
    }
}