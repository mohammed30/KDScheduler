using KDScheduler.Auditing.Dto;
using KDScheduler.Dto;
using KDScheduler.EntityChanges.Dto;
using System.Collections.Generic;

namespace KDScheduler.Auditing.Exporting
{
    public interface IAuditLogListExcelExporter
    {
        FileDto ExportToFile(List<AuditLogListDto> auditLogListDtos);

        FileDto ExportToFile(List<EntityChangeListDto> entityChangeListDtos);
    }
}
