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
using KDScheduler.Plot_services.Importing.Dto;

namespace KDScheduler.Plot_services
{
    public class Plot_serviceListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportPlot_serviceDto>(localizationManager), IExcelDataReader<ImportPlot_serviceDto>
    {

        public List<ImportPlot_serviceDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportPlot_serviceDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var plot_service = new ImportPlot_serviceDto();

        try
        {
            plot_service.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.id), exceptionMessage));
            plot_service.serviceID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.serviceID), exceptionMessage));
            plot_service.price = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service.price), exceptionMessage));
            plot_service.houseID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.houseID), exceptionMessage));
            plot_service.service_name = GetRequiredValueFromRowOrNull(row, nameof(plot_service.service_name), exceptionMessage);
            plot_service.priority = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.priority), exceptionMessage));
            plot_service.plotid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.plotid), exceptionMessage));
            plot_service.jobid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.jobid), exceptionMessage));
            plot_service.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.status), exceptionMessage));
            plot_service.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.siteid), exceptionMessage));
            plot_service.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service.deleted), exceptionMessage));
            plot_service.assignedid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.assignedid), exceptionMessage));
            plot_service.scheduled = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(plot_service.scheduled), exceptionMessage));
            plot_service.completed = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(plot_service.completed), exceptionMessage));
            plot_service.sell = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service.sell), exceptionMessage));
            plot_service.time = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service.time), exceptionMessage));
            plot_service.calloffid_remove = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.calloffid_remove), exceptionMessage));
            plot_service.assigned = GetOptionalValueFromRowOrNull<string>(row, nameof(plot_service.assigned), exceptionMessage);
            plot_service.callref = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.callref), exceptionMessage));
            plot_service.inisitals = GetRequiredValueFromRowOrNull(row, nameof(plot_service.inisitals), exceptionMessage);
            plot_service.permetre = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service.permetre), exceptionMessage));
            plot_service.qty = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.qty), exceptionMessage));
            plot_service.unit_cost = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service.unit_cost), exceptionMessage));
            plot_service.qty_complete = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service.qty_complete), exceptionMessage));
            plot_service.duplicated = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service.duplicated), exceptionMessage));
            plot_service.last_update = GetOptionalValueFromRowOrNull<string>(row, nameof(plot_service.last_update), exceptionMessage);

        }
        catch (Exception exception)
        {
            plot_service.Exception = exception.Message;
        }

        return plot_service;
    }

}
}