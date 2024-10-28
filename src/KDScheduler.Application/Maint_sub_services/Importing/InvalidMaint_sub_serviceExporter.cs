using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Maint_sub_services.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Maint_sub_services
{
    public class InvalidMaint_sub_serviceExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportMaint_sub_serviceDto>
    {
        public FileDto ExportToFile(List<ImportMaint_sub_serviceDto> maint_sub_serviceList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var maint_sub_service in maint_sub_serviceList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", maint_sub_service.Exception},
                    {"ID", maint_sub_service.ID},
                    {"sub_service_Name", maint_sub_service.sub_service_Name},
                    {"Service_Name", maint_sub_service.Service_Name},
                    {"deleted", maint_sub_service.deleted}
                });
        }

        return CreateExcelPackage("InvalidMaint_sub_serviceImportList.xlsx", items);
    }
}
}