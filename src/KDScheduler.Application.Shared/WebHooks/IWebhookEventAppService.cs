using System.Threading.Tasks;
using Abp.Webhooks;

namespace KDScheduler.WebHooks
{
    public interface IWebhookEventAppService
    {
        Task<WebhookEvent> Get(string id);
    }
}
