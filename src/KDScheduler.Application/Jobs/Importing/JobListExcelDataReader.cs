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
using KDScheduler.Jobs.Importing.Dto;

namespace KDScheduler.Jobs
{
    public class JobListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportJobDto>(localizationManager), IExcelDataReader<ImportJobDto>
    {

        public List<ImportJobDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportJobDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var job = new ImportJobDto();

        try
        {
            job.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(job.id), exceptionMessage));
            job.date_due = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(job.date_due), exceptionMessage));
            job.date_entered = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(job.date_entered), exceptionMessage));
            job.date_complete = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(job.date_complete), exceptionMessage));
            job.booked_by = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(job.booked_by), exceptionMessage));
            job.staff_nominated = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(job.staff_nominated), exceptionMessage));
            job.staff_completed = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(job.staff_completed), exceptionMessage));
            job.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(job.status), exceptionMessage));
            job.@ref = GetRequiredValueFromRowOrNull(row, nameof(job.@ref), exceptionMessage);
            job.notes = GetRequiredValueFromRowOrNull(row, nameof(job.notes), exceptionMessage);

            }
        catch (Exception exception)
        {
            job.Exception = exception.Message;
        }

        return job;
    }

}
}