using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Calloffs.Importing.Dto;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Calloffs
{

    public class ImportCalloffToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        CalloffListExcelDataReader dataReader,
        InvalidCalloffExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Calloff> calloffRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportCalloffDto, CalloffListExcelDataReader, InvalidCalloffExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToCalloffList";

    public override string SuccessMessageKey => "AllCalloffSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportCalloffDto entity)
    {
        var calloff = objectMapper.Map<Calloff>(entity);

        // Add your custom validation here.

        await calloffRepository.InsertAsync(calloff);
    }
}
}