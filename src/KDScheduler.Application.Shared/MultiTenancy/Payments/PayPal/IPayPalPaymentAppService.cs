using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.MultiTenancy.Payments.PayPal.Dto;

namespace KDScheduler.MultiTenancy.Payments.PayPal
{
    public interface IPayPalPaymentAppService : IApplicationService
    {
        Task ConfirmPayment(long paymentId, string paypalOrderId);

        PayPalConfigurationDto GetConfiguration();
    }
}
