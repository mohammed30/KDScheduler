using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Audits.Importing.Dto;
using KDScheduler.Audits.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Audits
{

    public class ImportAuditToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        AuditListExcelDataReader dataReader,
        InvalidAuditExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Audit> auditRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportAuditDto, AuditListExcelDataReader, InvalidAuditExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToAuditList";

    public override string SuccessMessageKey => "AllAuditSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportAuditDto entity)
    {
        var audit = objectMapper.Map<Audit>(entity);

        // Add your custom validation here.

        await auditRepository.InsertAsync(audit);
    }
}
}