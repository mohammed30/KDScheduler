using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.Configuration.Host.Dto;

namespace KDScheduler.Configuration.Host
{
    public interface IHostSettingsAppService : IApplicationService
    {
        Task<HostSettingsEditDto> GetAllSettings();

        Task UpdateAllSettings(HostSettingsEditDto input);

        Task SendTestEmail(SendTestEmailInput input);
    }
}
