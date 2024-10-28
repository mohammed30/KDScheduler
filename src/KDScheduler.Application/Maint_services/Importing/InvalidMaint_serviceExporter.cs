using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Maint_services.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Maint_services
{
    public class InvalidMaint_serviceExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportMaint_serviceDto>
    {
        public FileDto ExportToFile(List<ImportMaint_serviceDto> maint_serviceList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var maint_service in maint_serviceList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", maint_service.Exception},
                    {"id", maint_service.id},
                    {"service_name", maint_service.service_name},
                    {"priority", maint_service.priority},
                    {"include", maint_service.include},
                    {"deleted", maint_service.deleted},
                    {"permetre", maint_service.permetre},
                    {"unit_cost", maint_service.unit_cost},
                    {"unit_sell", maint_service.unit_sell},
                    {"exclude_no", maint_service.exclude_no}
                });
        }

        return CreateExcelPackage("InvalidMaint_serviceImportList.xlsx", items);
    }
}
}