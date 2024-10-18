using Abp.Application.Services;
using KDScheduler.Dto;
using KDScheduler.Logging.Dto;

namespace KDScheduler.Logging
{
    public interface IWebLogAppService : IApplicationService
    {
        GetLatestWebLogsOutput GetLatestWebLogs();

        FileDto DownloadWebLogs();
    }
}
