using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Houses.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Houses
{
    public class InvalidHouseExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportHouseDto>
    {
        public FileDto ExportToFile(List<ImportHouseDto> houseList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var house in houseList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", house.Exception},
                    {"id", house.id},
                    {"house_name", house.house_name},
                    {"customerid", house.customerid},
                    {"siteid", house.siteid},
                    {"deleted", house.deleted}
                });
        }

        return CreateExcelPackage("InvalidHouseImportList.xlsx", items);
    }
}
}