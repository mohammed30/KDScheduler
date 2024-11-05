using System;
using System.Collections.Generic;
using System.Dynamic;
using System.Linq;
using System.Text;
using Abp.Collections.Extensions;
using Abp.Localization;
using Abp.Localization.Sources;
using KDScheduler.CallOffs.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;

namespace KDScheduler.CallOffs
{
    public class CalloffListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportCalloffDto>(localizationManager),
            IExcelDataReader<ImportCalloffDto>
    {
        public List<ImportCalloffDto> GetEntitiesFromExcel(byte[] fileBytes)
        {
            return ProcessExcelFile(fileBytes, ProcessExcelRow);
        }

        private ImportCalloffDto ProcessExcelRow(dynamic row)
        {
            var exceptionMessage = new StringBuilder();
            var calloff = new ImportCalloffDto();

            try
            {
                calloff.id = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.id), exceptionMessage)
                );
                calloff.plot_description = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.plot_description),
                    exceptionMessage
                );
                calloff.staff = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.staff),
                    exceptionMessage
                );
                calloff.staffid = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.staffid), exceptionMessage)
                );
                calloff.datescheduled = Convert.ToDateTime(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.datescheduled),
                        exceptionMessage
                    )
                );
                calloff.datecomplete = Convert.ToDateTime(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.datecomplete),
                        exceptionMessage
                    )
                );
                calloff.status = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.status), exceptionMessage)
                );
                calloff.siteid = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.siteid), exceptionMessage)
                );
                calloff.service_description = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.service_description),
                    exceptionMessage
                );
                calloff.slot = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.slot), exceptionMessage)
                );
                calloff.datescheduledend = Convert.ToDateTime(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.datescheduledend),
                        exceptionMessage
                    )
                );
                calloff.duration = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.duration), exceptionMessage)
                );
                calloff.start_time = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.start_time), exceptionMessage)
                );
                calloff.sitetext = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.sitetext),
                    exceptionMessage
                );
                calloff.callref = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.callref), exceptionMessage)
                );
                calloff.deleted = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.deleted), exceptionMessage)
                );
                calloff.notes = GetOptionalValueFromRowOrNull<string>(
                    row,
                    nameof(calloff.notes),
                    exceptionMessage
                );
                calloff.typeid = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.typeid), exceptionMessage)
                );
                calloff.index_staff_qty = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.index_staff_qty),
                        exceptionMessage
                    )
                );
                calloff.index_staff_number = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.index_staff_number),
                        exceptionMessage
                    )
                );
                calloff.index_days_qty = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.index_days_qty),
                        exceptionMessage
                    )
                );
                calloff.index_days_number = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.index_days_number),
                        exceptionMessage
                    )
                );
                calloff.notesprice = Convert.ToDecimal(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.notesprice), exceptionMessage)
                );
                calloff.totalprice = Convert.ToDecimal(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.totalprice), exceptionMessage)
                );
                calloff.next_available = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.next_available),
                        exceptionMessage
                    )
                );
                calloff.hide_site_notes = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.hide_site_notes),
                        exceptionMessage
                    )
                );
                calloff.hide_spec_notes = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.hide_spec_notes),
                        exceptionMessage
                    )
                );
                calloff.reminder = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.reminder), exceptionMessage)
                );
                calloff.Reminder_Notes = GetOptionalValueFromRowOrNull<string>(
                    row,
                    nameof(calloff.Reminder_Notes),
                    exceptionMessage
                );
                calloff.Reminder_Repeat = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.Reminder_Repeat),
                        exceptionMessage
                    )
                );
                calloff.date_created = Convert.ToDateTime(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.date_created),
                        exceptionMessage
                    )
                );
                calloff.requested_by = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.requested_by),
                    exceptionMessage
                );
                calloff.created_by = GetRequiredValueFromRowOrNull(
                    row,
                    nameof(calloff.created_by),
                    exceptionMessage
                );
                calloff.note_count = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.note_count), exceptionMessage)
                );
                calloff.colours = GetOptionalValueFromRowOrNull<string>(
                    row,
                    nameof(calloff.colours),
                    exceptionMessage
                );
                calloff.job_notes = GetOptionalValueFromRowOrNull<string>(
                    row,
                    nameof(calloff.job_notes),
                    exceptionMessage
                );
                calloff.AM = Convert.ToBoolean(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.AM), exceptionMessage)
                );
                calloff.ftc_staffid = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.ftc_staffid),
                        exceptionMessage
                    )
                );
                calloff.ftc_duration = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.ftc_duration),
                        exceptionMessage
                    )
                );
                calloff.ftc_start_time = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.ftc_start_time),
                        exceptionMessage
                    )
                );
                calloff.ftc_datescheduled = Convert.ToDateTime(
                    GetRequiredValueFromRowOrNull(
                        row,
                        nameof(calloff.ftc_datescheduled),
                        exceptionMessage
                    )
                );
                calloff.ftc_status = Convert.ToInt32(
                    GetRequiredValueFromRowOrNull(row, nameof(calloff.ftc_status), exceptionMessage)
                );
            }
            catch (Exception exception)
            {
                calloff.Exception = exception.Message;
            }

            return calloff;
        }
    }
}
