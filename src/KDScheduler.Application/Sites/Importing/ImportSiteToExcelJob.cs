using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Sites.Importing.Dto;
using KDScheduler.Sites.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Sites
{

    public class ImportSiteToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        SiteListExcelDataReader dataReader,
        InvalidSiteExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Site> siteRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportSiteDto, SiteListExcelDataReader, InvalidSiteExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToSiteList";

    public override string SuccessMessageKey => "AllSiteSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportSiteDto entity)
    {
        var site = objectMapper.Map<Site>(entity);

        // Add your custom validation here.

        await siteRepository.InsertAsync(site);
    }
}
}