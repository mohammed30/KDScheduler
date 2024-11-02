using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Abp.BackgroundJobs;
using Abp.IO.Extensions;
using Abp.UI;
using Abp.Web.Models;
using KDScheduler.Authorization;
using KDScheduler.CallOffs;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Storage;
using KDScheduler.Web.Controllers;
using Microsoft.AspNetCore.Authorization;

namespace KDScheduler.Web.Controllers
{
    [Authorize]
    public class CalloffController : ExcelImportControllerBase
    {
        private readonly ITempFileCacheManager _tempFileCacheManager;

        protected readonly IBinaryObjectManager _binaryObjectManager;
        protected readonly IBackgroundJobManager _backgroundJobManager;

        public override string ImportExcelPermission => AppPermissions.Pages_Calloff_Create;

        public CalloffController(
            ITempFileCacheManager tempFileCacheManager,
            IBinaryObjectManager binaryObjectManager,
            IBackgroundJobManager backgroundJobManager
        )
            : base(binaryObjectManager, backgroundJobManager)
        {
            _tempFileCacheManager = tempFileCacheManager;
        }

        public override async Task EnqueueExcelImportJobAsync(ImportFromExcelJobArgs args)
        {
            await BackgroundJobManager.EnqueueAsync<
                ImportCalloffToExcelJob,
                ImportFromExcelJobArgs
            >(args);
        }
    }
}
