using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.Install.Dto;

namespace KDScheduler.Install
{
    public interface IInstallAppService : IApplicationService
    {
        Task Setup(InstallDto input);

        AppSettingsJsonDto GetAppSettingsJson();

        CheckDatabaseOutput CheckDatabase();
    }
}