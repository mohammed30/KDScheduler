using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Plot_service_deleteds.Importing.Dto;
using KDScheduler.Plot_service_deleteds.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Plot_service_deleteds
{

    public class ImportPlot_service_deletedToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Plot_service_deletedListExcelDataReader dataReader,
        InvalidPlot_service_deletedExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Plot_service_deleted> plot_service_deletedRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportPlot_service_deletedDto, Plot_service_deletedListExcelDataReader, InvalidPlot_service_deletedExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToPlot_service_deletedList";

    public override string SuccessMessageKey => "AllPlot_service_deletedSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportPlot_service_deletedDto entity)
    {
        var plot_service_deleted = objectMapper.Map<Plot_service_deleted>(entity);

        // Add your custom validation here.

        await plot_service_deletedRepository.InsertAsync(plot_service_deleted);
    }
}
}