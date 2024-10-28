using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Abp.Domain.Uow;
using Abp.IdentityFramework;
using Abp.Extensions;
using Abp.ObjectMapping;
using Abp.Domain.Repositories;
using Microsoft.AspNetCore.Identity;
using KDScheduler.Reminder.Importing.Dto;
using KDScheduler.Reminder.Dtos;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Notifications;
using KDScheduler.Storage;
using System;
using Abp.UI;

namespace KDScheduler.Reminder
{

    public class ImportRemindersToExcelJob(
        IObjectMapper objectMapper,
        IUnitOfWorkManager unitOfWorkManager,
        RemindersListExcelDataReader dataReader,
        InvalidRemindersExporter invalidEntityExporter,
        IAppNotifier appNotifier,
        IRepository<Reminders> remindersRepository,

        IBinaryObjectManager binaryObjectManager)
        : ImportToExcelJobBase<ImportRemindersDto, RemindersListExcelDataReader, InvalidRemindersExporter>(appNotifier,
            binaryObjectManager, unitOfWorkManager, dataReader, invalidEntityExporter)
    {
        public override string ErrorMessageKey => "FileCantBeConvertedToRemindersList";

    public override string SuccessMessageKey => "AllRemindersSuccessfullyImportedFromExcel";

    protected override async Task CreateEntityAsync(ImportRemindersDto entity)
    {
        var reminders = objectMapper.Map<Reminders>(entity);

        // Add your custom validation here.

        await remindersRepository.InsertAsync(reminders);
    }
}
}