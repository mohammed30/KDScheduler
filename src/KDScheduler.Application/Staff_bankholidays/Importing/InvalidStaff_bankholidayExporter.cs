using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Staff_bankholidays.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Staff_bankholidays
{
    public class InvalidStaff_bankholidayExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportStaff_bankholidayDto>
    {
        public FileDto ExportToFile(List<ImportStaff_bankholidayDto> staff_bankholidayList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var staff_bankholiday in staff_bankholidayList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", staff_bankholiday.Exception},
                    {"id", staff_bankholiday.id},
                    {"fromdate", staff_bankholiday.fromdate},
                    {"todate", staff_bankholiday.todate},
                    {"description", staff_bankholiday.description},
                    {"deleted", staff_bankholiday.deleted}
                });
        }

        return CreateExcelPackage("InvalidStaff_bankholidayImportList.xlsx", items);
    }
}
}