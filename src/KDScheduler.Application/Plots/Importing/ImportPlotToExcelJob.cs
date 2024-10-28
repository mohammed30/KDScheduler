using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Plots.Importing.Dto;
using KDScheduler.Plots.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Plots
{

    public class ImportPlotToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        PlotListExcelDataReader dataReader,
        InvalidPlotExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Plot> plotRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportPlotDto, PlotListExcelDataReader, InvalidPlotExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToPlotList";

    public override string SuccessMessageKey => "AllPlotSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportPlotDto entity)
    {
        var plot = objectMapper.Map<Plot>(entity);

        // Add your custom validation here.

        await plotRepository.InsertAsync(plot);
    }
}
}