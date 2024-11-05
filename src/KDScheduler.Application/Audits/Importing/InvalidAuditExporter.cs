using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Audits.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Audits
{
    public class InvalidAuditExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportAuditDto>
    {
        public FileDto ExportToFile(List<ImportAuditDto> auditList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var audit in auditList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", audit.Exception},
                    {"id", audit.id},
                    {"siteid", audit.siteid},
                    {"plotid", audit.plotid},
                    {"callref", audit.callref},
                    {"calloffid", audit.calloffid},
                    {"staffid", audit.staffid},
                    {"fullname", audit.fullname},
                    {"description", audit.description},
                    {"date", audit.date},
                    {"customerid", audit.customerid},
                    {"type", audit.type},
                    {"fulldescription", audit.fulldescription}
                });
        }

        return CreateExcelPackage("InvalidAuditImportList.xlsx", items);
    }
}
}