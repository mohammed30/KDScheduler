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
using KDScheduler.Plot_service_deleteds.Importing.Dto;

namespace KDScheduler.Plot_service_deleteds
{
    public class Plot_service_deletedListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportPlot_service_deletedDto>(localizationManager), IExcelDataReader<ImportPlot_service_deletedDto>
    {

        public List<ImportPlot_service_deletedDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportPlot_service_deletedDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var plot_service_deleted = new ImportPlot_service_deletedDto();

        try
        {
            plot_service_deleted.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.id), exceptionMessage));
            plot_service_deleted.serviceID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.serviceID), exceptionMessage));
            plot_service_deleted.price = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.price), exceptionMessage));
            plot_service_deleted.houseID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.houseID), exceptionMessage));
            plot_service_deleted.service_name = GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.service_name), exceptionMessage);
            plot_service_deleted.priority = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.priority), exceptionMessage));
            plot_service_deleted.plotid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.plotid), exceptionMessage));
            plot_service_deleted.jobid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.jobid), exceptionMessage));
            plot_service_deleted.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.status), exceptionMessage));
            plot_service_deleted.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.siteid), exceptionMessage));
            plot_service_deleted.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.deleted), exceptionMessage));
            plot_service_deleted.assignedid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.assignedid), exceptionMessage));
            plot_service_deleted.scheduled = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.scheduled), exceptionMessage));
            plot_service_deleted.completed = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.completed), exceptionMessage));
            plot_service_deleted.sell = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.sell), exceptionMessage));
            plot_service_deleted.time = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.time), exceptionMessage));
            plot_service_deleted.calloffid_remove = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.calloffid_remove), exceptionMessage));
            plot_service_deleted.assigned = GetOptionalValueFromRowOrNull<string>(row, nameof(plot_service_deleted.assigned), exceptionMessage);
            plot_service_deleted.callref = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.callref), exceptionMessage));
            plot_service_deleted.inisitals = GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.inisitals), exceptionMessage);
            plot_service_deleted.permetre = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.permetre), exceptionMessage));
            plot_service_deleted.qty = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.qty), exceptionMessage));
            plot_service_deleted.unit_cost = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.unit_cost), exceptionMessage));
            plot_service_deleted.qty_complete = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.qty_complete), exceptionMessage));
            plot_service_deleted.duplicated = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.duplicated), exceptionMessage));
            plot_service_deleted.origid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(plot_service_deleted.origid), exceptionMessage));

        }
        catch (Exception exception)
        {
            plot_service_deleted.Exception = exception.Message;
        }

        return plot_service_deleted;
    }

}
}