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
using KDScheduler.Staff_bankholidays.Importing.Dto;

namespace KDScheduler.Staff_bankholidays
{
    public class Staff_bankholidayListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportStaff_bankholidayDto>(localizationManager), IExcelDataReader<ImportStaff_bankholidayDto>
    {

        public List<ImportStaff_bankholidayDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportStaff_bankholidayDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var staff_bankholiday = new ImportStaff_bankholidayDto();

        try
        {
            staff_bankholiday.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_bankholiday.id), exceptionMessage));
            staff_bankholiday.fromdate = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff_bankholiday.fromdate), exceptionMessage));
            staff_bankholiday.todate = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff_bankholiday.todate), exceptionMessage));
            staff_bankholiday.description = GetRequiredValueFromRowOrNull(row, nameof(staff_bankholiday.description), exceptionMessage);
            staff_bankholiday.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(staff_bankholiday.deleted), exceptionMessage));

        }
        catch (Exception exception)
        {
            staff_bankholiday.Exception = exception.Message;
        }

        return staff_bankholiday;
    }

}
}