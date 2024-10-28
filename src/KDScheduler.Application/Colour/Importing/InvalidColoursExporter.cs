using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Colour.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Colour
{
    public class InvalidColoursExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportColoursDto>
    {
        public FileDto ExportToFile(List<ImportColoursDto> coloursList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var colours in coloursList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", colours.Exception},
                    {"id", colours.id},
                    {"colour", colours.colour},
                    {"rgb", colours.rgb},
                    {"deleted", colours.deleted},
                    {"special", colours.special},
                    {"last_update", colours.last_update}
                });
        }

        return CreateExcelPackage("InvalidColoursImportList.xlsx", items);
    }
}
}