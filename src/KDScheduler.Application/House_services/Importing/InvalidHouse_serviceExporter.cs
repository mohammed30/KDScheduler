using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.House_services.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.House_services
{
    public class InvalidHouse_serviceExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportHouse_serviceDto>
    {
        public FileDto ExportToFile(List<ImportHouse_serviceDto> house_serviceList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var house_service in house_serviceList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", house_service.Exception},
                    {"id", house_service.id},
                    {"serviceID", house_service.serviceID},
                    {"price", house_service.price},
                    {"houseID", house_service.houseID},
                    {"service_name", house_service.service_name},
                    {"priority", house_service.priority},
                    {"sell", house_service.sell},
                    {"deleted", house_service.deleted},
                    {"time", house_service.time},
                    {"permetre", house_service.permetre},
                    {"qty", house_service.qty},
                    {"unit_cost", house_service.unit_cost},
                    {"unit_sell", house_service.unit_sell}
                });
        }

        return CreateExcelPackage("InvalidHouse_serviceImportList.xlsx", items);
    }
}
}