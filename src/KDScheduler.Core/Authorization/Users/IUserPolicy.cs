using System.Threading.Tasks;
using Abp.Domain.Policies;

namespace KDScheduler.Authorization.Users
{
    public interface IUserPolicy : IPolicy
    {
        Task CheckMaxUserCountAsync(int tenantId);
    }
}
