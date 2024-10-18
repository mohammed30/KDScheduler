using Abp;
using System.Threading.Tasks;

namespace KDScheduler.Authorization.Users.DataCleaners
{
    public interface IUserDataCleaner
    {
        Task CleanUserData(UserIdentifier userIdentifier);
    }
}
