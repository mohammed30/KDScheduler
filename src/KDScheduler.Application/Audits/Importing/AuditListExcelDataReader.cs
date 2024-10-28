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
using KDScheduler.Audits.Importing.Dto;

namespace KDScheduler.Audits
{
    public class AuditListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportAuditDto>(localizationManager), IExcelDataReader<ImportAuditDto>
    {

        public List<ImportAuditDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportAuditDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var audit = new ImportAuditDto();

        try
        {
            audit.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.id), exceptionMessage));
            audit.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.siteid), exceptionMessage));
            audit.plotid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.plotid), exceptionMessage));
            audit.callref = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.callref), exceptionMessage));
            audit.calloffid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.calloffid), exceptionMessage));
            audit.staffid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.staffid), exceptionMessage));
            audit.fullname = GetRequiredValueFromRowOrNull(row, nameof(audit.fullname), exceptionMessage);
            audit.description = GetRequiredValueFromRowOrNull(row, nameof(audit.description), exceptionMessage);
            audit.date = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(audit.date), exceptionMessage));
            audit.customerid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.customerid), exceptionMessage));
            audit.type = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(audit.type), exceptionMessage));
            audit.fulldescription = GetOptionalValueFromRowOrNull<string>(row, nameof(audit.fulldescription), exceptionMessage);

        }
        catch (Exception exception)
        {
            audit.Exception = exception.Message;
        }

        return audit;
    }

}
}