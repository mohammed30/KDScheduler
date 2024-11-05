using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Plot_colour.Importing.Dto;
using KDScheduler.Plot_colour.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Plot_colour
{

    public class ImportPlot_coloursToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        Plot_coloursListExcelDataReader dataReader,
        InvalidPlot_coloursExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Plot_colours> plot_coloursRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportPlot_coloursDto, Plot_coloursListExcelDataReader, InvalidPlot_coloursExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToPlot_coloursList";

    public override string SuccessMessageKey => "AllPlot_coloursSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportPlot_coloursDto entity)
    {
        var plot_colours = objectMapper.Map<Plot_colours>(entity);

        // Add your custom validation here.

        await plot_coloursRepository.InsertAsync(plot_colours);
    }
}
}