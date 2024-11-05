using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Staffs.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Staffs
{
    public class InvalidStaffExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportStaffDto>
    {
        public FileDto ExportToFile(List<ImportStaffDto> staffList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var staff in staffList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", staff.Exception},
                    {"id", staff.id},
                    {"firstname", staff.firstname},
                    {"lastname", staff.lastname},
                    {"fullname", staff.fullname},
                    {"status", staff.status},
                    {"mobile", staff.mobile},
                    {"email", staff.email},
                    {"payrole_ref", staff.payrole_ref},
                    {"position", staff.position},
                    {"username", staff.username},
                    {"password", staff.password},
                    {"title", staff.title},
                    {"applicator", staff.applicator},
                    {"admin", staff.admin},
                    {"holidays", staff.holidays},
                    {"holidays_booked", staff.holidays_booked},
                    {"holidays_ill", staff.holidays_ill},
                    {"initials", staff.initials},
                    {"started", staff.started},
                    {"ended", staff.ended},
                    {"wage", staff.wage},
                    {"wagetype", staff.wagetype},
                    {"deleted", staff.deleted}
                });
        }

        return CreateExcelPackage("InvalidStaffImportList.xlsx", items);
    }
}
}