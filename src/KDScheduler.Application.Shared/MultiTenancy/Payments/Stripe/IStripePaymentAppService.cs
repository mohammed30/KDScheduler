using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.MultiTenancy.Payments.Dto;
using KDScheduler.MultiTenancy.Payments.Stripe.Dto;

namespace KDScheduler.MultiTenancy.Payments.Stripe
{
    public interface IStripePaymentAppService : IApplicationService
    {
        Task ConfirmPayment(StripeConfirmPaymentInput input);

        StripeConfigurationDto GetConfiguration();
        
        Task<string> CreatePaymentSession(StripeCreatePaymentSessionInput input);
    }
}