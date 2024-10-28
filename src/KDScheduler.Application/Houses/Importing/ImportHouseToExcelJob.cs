using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Houses.Importing.Dto;
using KDScheduler.Houses.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Houses
{

    public class ImportHouseToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        HouseListExcelDataReader dataReader,
        InvalidHouseExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<House> houseRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportHouseDto, HouseListExcelDataReader, InvalidHouseExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToHouseList";

    public override string SuccessMessageKey => "AllHouseSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportHouseDto entity)
    {
        var house = objectMapper.Map<House>(entity);

        // Add your custom validation here.

        await houseRepository.InsertAsync(house);
    }
}
}