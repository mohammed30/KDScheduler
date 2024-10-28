using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Staff_holidays.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Staff_holidays
{
    public class InvalidStaff_holidayExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportStaff_holidayDto>
    {
        public FileDto ExportToFile(List<ImportStaff_holidayDto> staff_holidayList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var staff_holiday in staff_holidayList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", staff_holiday.Exception},
                    {"id", staff_holiday.id},
                    {"staffid", staff_holiday.staffid},
                    {"fromdate", staff_holiday.fromdate},
                    {"todate", staff_holiday.todate},
                    {"bankholidayid", staff_holiday.bankholidayid},
                    {"type", staff_holiday.type},
                    {"deleted", staff_holiday.deleted},
                    {"period", staff_holiday.period}
                });
        }

        return CreateExcelPackage("InvalidStaff_holidayImportList.xlsx", items);
    }
}
}