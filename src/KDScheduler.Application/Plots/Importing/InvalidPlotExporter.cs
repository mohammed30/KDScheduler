using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Plots.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Plots
{
    public class InvalidPlotExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportPlotDto>
    {
        public FileDto ExportToFile(List<ImportPlotDto> plotList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var plot in plotList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", plot.Exception},
                    {"id", plot.id},
                    {"siteid", plot.siteid},
                    {"plot_ref", plot.plot_ref},
                    {"houseid", plot.houseid},
                    {"plot_status", plot.plot_status},
                    {"customerid", plot.customerid},
                    {"deleted", plot.deleted},
                    {"house_name", plot.house_name},
                    {"tmp", plot.tmp}
                });
        }

        return CreateExcelPackage("InvalidPlotImportList.xlsx", items);
    }
}
}