using System.Threading.Tasks;
using KDScheduler.Authorization.Users;

namespace KDScheduler.WebHooks
{
    public interface IAppWebhookPublisher
    {
        Task PublishTestWebhook();
    }
}
