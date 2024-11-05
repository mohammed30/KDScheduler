using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Text;
using Abp.Localization;
using Abp.Localization.Sources;
using System.Linq;
using Abp.Collections.Extensions;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Plot_colour.Importing.Dto;

namespace KDScheduler.Plot_colour
{
    public class Plot_coloursListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportPlot_coloursDto>(localizationManager), IExcelDataReader<ImportPlot_coloursDto>
    {

        public List<ImportPlot_coloursDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportPlot_coloursDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var plot_colours = new ImportPlot_coloursDto();

        try
        {
            plot_colours.ID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_colours.ID), exceptionMessage));
            plot_colours.Service_name = GetRequiredValueFromRowOrNull(row, nameof(plot_colours.Service_name), exceptionMessage);
            plot_colours.Sub_Service_Name = GetRequiredValueFromRowOrNull(row, nameof(plot_colours.Sub_Service_Name), exceptionMessage);
            plot_colours.Colour_ID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_colours.Colour_ID), exceptionMessage));
            plot_colours.plotid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_colours.plotid), exceptionMessage));

        }
        catch (Exception exception)
        {
            plot_colours.Exception = exception.Message;
        }

        return plot_colours;
    }

}
}