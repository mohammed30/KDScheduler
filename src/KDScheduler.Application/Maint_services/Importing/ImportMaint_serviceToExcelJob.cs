using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Maint_services.Importing.Dto;
using KDScheduler.Maint_services.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Maint_services
{

    public class ImportMaint_serviceToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Maint_serviceListExcelDataReader dataReader,
        InvalidMaint_serviceExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Maint_service> maint_serviceRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportMaint_serviceDto, Maint_serviceListExcelDataReader, InvalidMaint_serviceExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToMaint_serviceList";

    public override string SuccessMessageKey => "AllMaint_serviceSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportMaint_serviceDto entity)
    {
        var maint_service = objectMapper.Map<Maint_service>(entity);

        // Add your custom validation here.

        await maint_serviceRepository.InsertAsync(maint_service);
    }
}
}