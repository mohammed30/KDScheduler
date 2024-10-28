using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Plot_services.Importing.Dto;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Plot_services
{

    public class ImportPlot_serviceToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Plot_serviceListExcelDataReader dataReader,
        InvalidPlot_serviceExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Plot_service> plot_serviceRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportPlot_serviceDto, Plot_serviceListExcelDataReader, InvalidPlot_serviceExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToPlot_serviceList";

    public override string SuccessMessageKey => "AllPlot_serviceSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportPlot_serviceDto entity)
    {
        var plot_service = objectMapper.Map<Plot_service>(entity);

        // Add your custom validation here.

        await plot_serviceRepository.InsertAsync(plot_service);
    }
}
}