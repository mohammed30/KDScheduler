using System.Collections.Generic;
using KDScheduler.Audits.Dtos;
using KDScheduler.Dto;

namespace KDScheduler.Audits.Exporting
{
    public interface IAuditExcelExporter
    {
        FileDto ExportToFile(List<GetAuditForViewDto> audit, List<string> selectedColumns);
    }
}