using System.Threading.Tasks;
using KDScheduler.Sessions.Dto;

namespace KDScheduler.Web.Session
{
    public interface IPerRequestSessionCache
    {
        Task<GetCurrentLoginInformationsOutput> GetCurrentLoginInformationsAsync();
    }
}
