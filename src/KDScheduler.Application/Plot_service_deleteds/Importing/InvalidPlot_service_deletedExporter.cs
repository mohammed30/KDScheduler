using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Plot_service_deleteds.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Plot_service_deleteds
{
    public class InvalidPlot_service_deletedExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportPlot_service_deletedDto>
    {
        public FileDto ExportToFile(List<ImportPlot_service_deletedDto> plot_service_deletedList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var plot_service_deleted in plot_service_deletedList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", plot_service_deleted.Exception},
                    {"id", plot_service_deleted.id},
                    {"serviceID", plot_service_deleted.serviceID},
                    {"price", plot_service_deleted.price},
                    {"houseID", plot_service_deleted.houseID},
                    {"service_name", plot_service_deleted.service_name},
                    {"priority", plot_service_deleted.priority},
                    {"plotid", plot_service_deleted.plotid},
                    {"jobid", plot_service_deleted.jobid},
                    {"status", plot_service_deleted.status},
                    {"siteid", plot_service_deleted.siteid},
                    {"deleted", plot_service_deleted.deleted},
                    {"assignedid", plot_service_deleted.assignedid},
                    {"scheduled", plot_service_deleted.scheduled},
                    {"completed", plot_service_deleted.completed},
                    {"sell", plot_service_deleted.sell},
                    {"time", plot_service_deleted.time},
                    {"calloffid_remove", plot_service_deleted.calloffid_remove},
                    {"assigned", plot_service_deleted.assigned},
                    {"callref", plot_service_deleted.callref},
                    {"inisitals", plot_service_deleted.inisitals},
                    {"permetre", plot_service_deleted.permetre},
                    {"qty", plot_service_deleted.qty},
                    {"unit_cost", plot_service_deleted.unit_cost},
                    {"qty_complete", plot_service_deleted.qty_complete},
                    {"duplicated", plot_service_deleted.duplicated},
                    {"origid", plot_service_deleted.origid}
                });
        }

        return CreateExcelPackage("InvalidPlot_service_deletedImportList.xlsx", items);
    }
}
}