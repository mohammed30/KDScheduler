using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Jobs.Importing.Dto;
using KDScheduler.Jobs.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Jobs
{

    public class ImportJobToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        JobListExcelDataReader dataReader,
        InvalidJobExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Job> jobRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportJobDto, JobListExcelDataReader, InvalidJobExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToJobList";

    public override string SuccessMessageKey => "AllJobSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportJobDto entity)
    {
        var job = objectMapper.Map<Job>(entity);

        // Add your custom validation here.

        await jobRepository.InsertAsync(job);
    }
}
}