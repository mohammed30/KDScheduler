using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Reminder.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Reminder
{
    public class InvalidRemindersExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportRemindersDto>
    {
        public FileDto ExportToFile(List<ImportRemindersDto> remindersList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var reminders in remindersList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", reminders.Exception},
                    {"id", reminders.id},
                    {"reference", reminders.reference},
                    {"date", reminders.date},
                    {"description", reminders.description},
                    {"notes", reminders.notes},
                    {"deleted", reminders.deleted},
                    {"ignore", reminders.ignore},
                    {"remove", reminders.remove},
                    {"repeat", reminders.repeat},
                    {"type", reminders.type}
                });
        }

        return CreateExcelPackage("InvalidRemindersImportList.xlsx", items);
    }
}
}