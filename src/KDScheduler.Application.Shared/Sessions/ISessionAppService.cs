using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.Sessions.Dto;

namespace KDScheduler.Sessions
{
    public interface ISessionAppService : IApplicationService
    {
        Task<GetCurrentLoginInformationsOutput> GetCurrentLoginInformations();

        Task<UpdateUserSignInTokenOutput> UpdateUserSignInToken();
    }
}
