using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Text;
using Abp.Localization;
using Abp.Localization.Sources;
using System.Linq;
using Abp.Collections.Extensions;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Reminder.Importing.Dto;

namespace KDScheduler.Reminder
{
    public class RemindersListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportRemindersDto>(localizationManager), IExcelDataReader<ImportRemindersDto>
    {

        public List<ImportRemindersDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportRemindersDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var reminders = new ImportRemindersDto();

        try
        {
            reminders.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(reminders.id), exceptionMessage));
            reminders.reference = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(reminders.reference), exceptionMessage));
            reminders.date = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(reminders.date), exceptionMessage));
            reminders.description = GetRequiredValueFromRowOrNull(row, nameof(reminders.description), exceptionMessage);
            reminders.notes = GetOptionalValueFromRowOrNull<string>(row, nameof(reminders.notes), exceptionMessage);
            reminders.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(reminders.deleted), exceptionMessage));
            reminders.ignore = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(reminders.ignore), exceptionMessage));
            reminders.remove = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(reminders.remove), exceptionMessage));
            reminders.repeat = Convert.ToBoolean(GetOptionalValueFromRowOrNull<bool>(row, nameof(reminders.repeat), exceptionMessage));
            reminders.type = GetRequiredValueFromRowOrNull(row, nameof(reminders.type), exceptionMessage);

        }
        catch (Exception exception)
        {
            reminders.Exception = exception.Message;
        }

        return reminders;
    }

}
}