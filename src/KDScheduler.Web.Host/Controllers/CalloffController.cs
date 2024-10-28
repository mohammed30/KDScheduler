using System;
using System.IO;
using System.Linq;
using Abp.IO.Extensions;
using Abp.UI;
using Abp.Web.Models;
using Microsoft.AspNetCore.Authorization;
using KDScheduler.Storage;

using Abp.BackgroundJobs;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Web.Controllers;
using KDScheduler.Authorization;
using System.Threading.Tasks;
using KDScheduler.Calloffs;

namespace KDScheduler.Web.Controllers
{
    [Authorize]
    public class CalloffController : ExcelImportControllerBase
    {
        private readonly ITempFileCacheManager _tempFileCacheManager;

        protected readonly IBinaryObjectManager _binaryObjectManager;
        protected readonly IBackgroundJobManager _backgroundJobManager;

        public override string ImportExcelPermission => AppPermissions.Pages_Calloff_Create;

        public CalloffController(ITempFileCacheManager tempFileCacheManager, IBinaryObjectManager binaryObjectManager, IBackgroundJobManager backgroundJobManager) : base(binaryObjectManager, backgroundJobManager)
        {
            _tempFileCacheManager = tempFileCacheManager;
        }

        public override async Task EnqueueExcelImportJobAsync(ImportFromExcelJobArgs args)
        {
            await BackgroundJobManager.EnqueueAsync<ImportCalloffToExcelJob, ImportFromExcelJobArgs>(args);
        }

    }
}