using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Serials.Importing.Dto;
using KDScheduler.Serials.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Serials
{

    public class ImportSerialToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        SerialListExcelDataReader dataReader,
        InvalidSerialExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Serial> serialRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportSerialDto, SerialListExcelDataReader, InvalidSerialExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToSerialList";

    public override string SuccessMessageKey => "AllSerialSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportSerialDto entity)
    {
        var serial = objectMapper.Map<Serial>(entity);

        // Add your custom validation here.

        await serialRepository.InsertAsync(serial);
    }
}
}