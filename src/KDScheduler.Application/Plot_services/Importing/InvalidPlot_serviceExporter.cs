using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Plot_services.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Plot_services
{
    public class InvalidPlot_serviceExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportPlot_serviceDto>
    {
        public FileDto ExportToFile(List<ImportPlot_serviceDto> plot_serviceList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var plot_service in plot_serviceList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", plot_service.Exception},
                    {"id", plot_service.id},
                    {"serviceID", plot_service.serviceID},
                    {"price", plot_service.price},
                    {"houseID", plot_service.houseID},
                    {"service_name", plot_service.service_name},
                    {"priority", plot_service.priority},
                    {"plotid", plot_service.plotid},
                    {"jobid", plot_service.jobid},
                    {"status", plot_service.status},
                    {"siteid", plot_service.siteid},
                    {"deleted", plot_service.deleted},
                    {"assignedid", plot_service.assignedid},
                    {"scheduled", plot_service.scheduled},
                    {"completed", plot_service.completed},
                    {"sell", plot_service.sell},
                    {"time", plot_service.time},
                    {"calloffid_remove", plot_service.calloffid_remove},
                    {"assigned", plot_service.assigned},
                    {"callref", plot_service.callref},
                    {"inisitals", plot_service.inisitals},
                    {"permetre", plot_service.permetre},
                    {"qty", plot_service.qty},
                    {"unit_cost", plot_service.unit_cost},
                    {"qty_complete", plot_service.qty_complete},
                    {"duplicated", plot_service.duplicated},
                    {"last_update", plot_service.last_update}
                });
        }

        return CreateExcelPackage("InvalidPlot_serviceImportList.xlsx", items);
    }
}
}