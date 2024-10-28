using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.House_services.Importing.Dto;
using KDScheduler.House_services.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.House_services
{

    public class ImportHouse_serviceToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        House_serviceListExcelDataReader dataReader,
        InvalidHouse_serviceExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<House_service> house_serviceRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportHouse_serviceDto, House_serviceListExcelDataReader, InvalidHouse_serviceExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToHouse_serviceList";

    public override string SuccessMessageKey => "AllHouse_serviceSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportHouse_serviceDto entity)
    {
        var house_service = objectMapper.Map<House_service>(entity);

        // Add your custom validation here.

        await house_serviceRepository.InsertAsync(house_service);
    }
}
}