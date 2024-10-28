using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Plot_colour.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Plot_colour
{
    public class InvalidPlot_coloursExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportPlot_coloursDto>
    {
        public FileDto ExportToFile(List<ImportPlot_coloursDto> plot_coloursList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var plot_colours in plot_coloursList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", plot_colours.Exception},
                    {"ID", plot_colours.ID},
                    {"Service_name", plot_colours.Service_name},
                    {"Sub_Service_Name", plot_colours.Sub_Service_Name},
                    {"Colour_ID", plot_colours.Colour_ID},
                    {"plotid", plot_colours.plotid}
                });
        }

        return CreateExcelPackage("InvalidPlot_coloursImportList.xlsx", items);
    }
}
}