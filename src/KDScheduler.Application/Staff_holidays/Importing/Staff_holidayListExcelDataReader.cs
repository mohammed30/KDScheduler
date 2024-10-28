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
using KDScheduler.Staff_holidays.Importing.Dto;

namespace KDScheduler.Staff_holidays
{
    public class Staff_holidayListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportStaff_holidayDto>(localizationManager), IExcelDataReader<ImportStaff_holidayDto>
    {

        public List<ImportStaff_holidayDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportStaff_holidayDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var staff_holiday = new ImportStaff_holidayDto();

        try
        {
            staff_holiday.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.id), exceptionMessage));
            staff_holiday.staffid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.staffid), exceptionMessage));
            staff_holiday.fromdate = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.fromdate), exceptionMessage));
            staff_holiday.todate = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.todate), exceptionMessage));
            staff_holiday.bankholidayid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.bankholidayid), exceptionMessage));
            staff_holiday.type = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.type), exceptionMessage));
            staff_holiday.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.deleted), exceptionMessage));
            staff_holiday.period = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff_holiday.period), exceptionMessage));

        }
        catch (Exception exception)
        {
            staff_holiday.Exception = exception.Message;
        }

        return staff_holiday;
    }

}
}