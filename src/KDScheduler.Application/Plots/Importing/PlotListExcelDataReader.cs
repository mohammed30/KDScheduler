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
using KDScheduler.Plots.Importing.Dto;

namespace KDScheduler.Plots
{
    public class PlotListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportPlotDto>(localizationManager), IExcelDataReader<ImportPlotDto>
    {

        public List<ImportPlotDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportPlotDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var plot = new ImportPlotDto();

        try
        {
            plot.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.id), exceptionMessage));
            plot.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.siteid), exceptionMessage));
            plot.plot_ref = GetRequiredValueFromRowOrNull(row, nameof(plot.plot_ref), exceptionMessage);
            plot.houseid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.houseid), exceptionMessage));
            plot.plot_status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.plot_status), exceptionMessage));
            plot.customerid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.customerid), exceptionMessage));
            plot.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot.deleted), exceptionMessage));
            plot.house_name = GetRequiredValueFromRowOrNull(row, nameof(plot.house_name), exceptionMessage);
            plot.tmp = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot.tmp), exceptionMessage));

        }
        catch (Exception exception)
        {
            plot.Exception = exception.Message;
        }

        return plot;
    }

}
}