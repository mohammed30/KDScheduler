using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Jobs.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Jobs
{
    public class InvalidJobExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportJobDto>
    {
        public FileDto ExportToFile(List<ImportJobDto> jobList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var job in jobList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", job.Exception},
                    {"id", job.id},
                    {"date_due", job.date_due},
                    {"date_entered", job.date_entered},
                    {"date_complete", job.date_complete},
                    {"booked_by", job.booked_by},
                    {"staff_nominated", job.staff_nominated},
                    {"staff_completed", job.staff_completed},
                    {"status", job.status},
                    {"ref", job.@ref},
                    {"notes", job.notes}
                });
        }

        return CreateExcelPackage("InvalidJobImportList.xlsx", items);
    }
}
}