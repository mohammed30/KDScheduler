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
using KDScheduler.Staffs.Importing.Dto;

namespace KDScheduler.Staffs
{
    public class StaffListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportStaffDto>(localizationManager), IExcelDataReader<ImportStaffDto>
    {

        public List<ImportStaffDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportStaffDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var staff = new ImportStaffDto();

        try
        {
            staff.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.id), exceptionMessage));
            staff.firstname = GetRequiredValueFromRowOrNull(row, nameof(staff.firstname), exceptionMessage);
            staff.lastname = GetRequiredValueFromRowOrNull(row, nameof(staff.lastname), exceptionMessage);
            staff.fullname = GetRequiredValueFromRowOrNull(row, nameof(staff.fullname), exceptionMessage);
            staff.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.status), exceptionMessage));
            staff.mobile = GetRequiredValueFromRowOrNull(row, nameof(staff.mobile), exceptionMessage);
            staff.email = GetRequiredValueFromRowOrNull(row, nameof(staff.email), exceptionMessage);
            staff.payrole_ref = GetRequiredValueFromRowOrNull(row, nameof(staff.payrole_ref), exceptionMessage);
            staff.position = GetRequiredValueFromRowOrNull(row, nameof(staff.position), exceptionMessage);
            staff.username = GetRequiredValueFromRowOrNull(row, nameof(staff.username), exceptionMessage);
            staff.password = GetRequiredValueFromRowOrNull(row, nameof(staff.password), exceptionMessage);
            staff.title = GetRequiredValueFromRowOrNull(row, nameof(staff.title), exceptionMessage);
            staff.applicator = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.applicator), exceptionMessage));
            staff.admin = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.admin), exceptionMessage));
            staff.holidays = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.holidays), exceptionMessage));
            staff.holidays_booked = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(staff.holidays_booked), exceptionMessage));
            staff.holidays_ill = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(staff.holidays_ill), exceptionMessage));
            staff.initials = GetOptionalValueFromRowOrNull<string>(row, nameof(staff.initials), exceptionMessage);
            staff.started = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff.started), exceptionMessage));
            staff.ended = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(staff.ended), exceptionMessage));
            staff.wage = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(staff.wage), exceptionMessage));
            staff.wagetype = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(staff.wagetype), exceptionMessage));
            staff.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(staff.deleted), exceptionMessage));

        }
        catch (Exception exception)
        {
            staff.Exception = exception.Message;
        }

        return staff;
    }

}
}