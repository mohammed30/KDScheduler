using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Repositories;
using Abp.Domain.Uow;
using Abp.Extensions;
using Abp.IdentityFramework;
using Abp.ObjectMapping;
using Abp.UI;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.CallOffs.Importing.Dto;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using Microsoft.AspNetCore.Identity;

namespace KDScheduler.CallOffs
{
    public class ImportCalloffToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        CalloffListExcelDataReader dataReader,
        InvalidCalloffExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<CallOff> calloffRepository,
        IBinaryObjectManager binaryObjectManager
    )
        : ImportToExcelJobBase<
            ImportCalloffDto,
            CalloffListExcelDataReader,
            InvalidCalloffExporter
        >(appNotifier, binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToCalloffList";

        public override string SuccessMessageKey => "AllCalloffSuccessfullyImportedFromExcel";

        protected override async Task CreateEntityAsync(ImportCalloffDto entity)
        {
            var calloff = objectMapper.Map<CallOff>(entity);

            // Add your custom validation here.

            await calloffRepository.InsertAsync(calloff);
        }
    }
}
