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
using KDScheduler.Site_Contacts;

namespace KDScheduler.Web.Controllers
{
    [Authorize]
    public class Site_ContactController : ExcelImportControllerBase
    {
        private readonly ITempFileCacheManager _tempFileCacheManager;

        protected readonly IBinaryObjectManager _binaryObjectManager;
        protected readonly IBackgroundJobManager _backgroundJobManager;

        public override string ImportExcelPermission => AppPermissions.Pages_Site_Contact_Create;

        public Site_ContactController(ITempFileCacheManager tempFileCacheManager, IBinaryObjectManager binaryObjectManager, IBackgroundJobManager backgroundJobManager) : base(binaryObjectManager, backgroundJobManager)
        {
            _tempFileCacheManager = tempFileCacheManager;
        }

        public override async Task EnqueueExcelImportJobAsync(ImportFromExcelJobArgs args)
        {
            await BackgroundJobManager.EnqueueAsync<ImportSite_ContactToExcelJob, ImportFromExcelJobArgs>(args);
        }

    }
}