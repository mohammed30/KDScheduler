using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using KDScheduler.MultiTenancy.Accounting.Dto;

namespace KDScheduler.MultiTenancy.Accounting
{
    public interface IInvoiceAppService
    {
        Task<InvoiceDto> GetInvoiceInfo(EntityDto<long> input);

        Task CreateInvoice(CreateInvoiceDto input);
    }
}
