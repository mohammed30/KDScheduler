using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Colour.Importing.Dto;
using KDScheduler.Colour.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Colour
{

    public class ImportColoursToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        ColoursListExcelDataReader dataReader,
        InvalidColoursExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Colours> coloursRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportColoursDto, ColoursListExcelDataReader, InvalidColoursExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToColoursList";

    public override string SuccessMessageKey => "AllColoursSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportColoursDto entity)
    {
        var colours = objectMapper.Map<Colours>(entity);

        // Add your custom validation here.

        await coloursRepository.InsertAsync(colours);
    }
}
}