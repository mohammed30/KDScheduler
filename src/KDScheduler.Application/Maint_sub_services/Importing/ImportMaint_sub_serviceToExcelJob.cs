using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Maint_sub_services.Importing.Dto;
using KDScheduler.Maint_sub_services.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Maint_sub_services
{

    public class ImportMaint_sub_serviceToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Maint_sub_serviceListExcelDataReader dataReader,
        InvalidMaint_sub_serviceExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Maint_sub_service> maint_sub_serviceRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportMaint_sub_serviceDto, Maint_sub_serviceListExcelDataReader, InvalidMaint_sub_serviceExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToMaint_sub_serviceList";

    public override string SuccessMessageKey => "AllMaint_sub_serviceSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportMaint_sub_serviceDto entity)
    {
        var maint_sub_service = objectMapper.Map<Maint_sub_service>(entity);

        // Add your custom validation here.

        await maint_sub_serviceRepository.InsertAsync(maint_sub_service);
    }
}
}