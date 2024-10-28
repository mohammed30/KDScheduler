using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Serials.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Serials
{
    public class InvalidSerialExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportSerialDto>
    {
        public FileDto ExportToFile(List<ImportSerialDto> serialList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var serial in serialList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", serial.Exception},
                    {"keyname", serial.keyname},
                    {"value", serial.value}
                });
        }

        return CreateExcelPackage("InvalidSerialImportList.xlsx", items);
    }
}
}