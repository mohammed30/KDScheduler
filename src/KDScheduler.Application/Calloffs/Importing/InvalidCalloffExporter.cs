using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.CallOffs.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.CallOffs
{
    public class InvalidCalloffExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager),
            IExcelInvalidEntityExporter<ImportCalloffDto>
    {
        public FileDto ExportToFile(List<ImportCalloffDto> calloffList)
        {
            var items = new List<Dictionary<string, object>>();

            foreach (var calloff in calloffList)
            {
                items.Add(
                    new Dictionary<string, object>()
                    {
                        { "Refuse Reason", calloff.Exception },
                        { "id", calloff.id },
                        { "plot_description", calloff.plot_description },
                        { "staff", calloff.staff },
                        { "staffid", calloff.staffid },
                        { "datescheduled", calloff.datescheduled },
                        { "datecomplete", calloff.datecomplete },
                        { "status", calloff.status },
                        { "siteid", calloff.siteid },
                        { "service_description", calloff.service_description },
                        { "slot", calloff.slot },
                        { "datescheduledend", calloff.datescheduledend },
                        { "duration", calloff.duration },
                        { "start_time", calloff.start_time },
                        { "sitetext", calloff.sitetext },
                        { "callref", calloff.callref },
                        { "deleted", calloff.deleted },
                        { "notes", calloff.notes },
                        { "typeid", calloff.typeid },
                        { "index_staff_qty", calloff.index_staff_qty },
                        { "index_staff_number", calloff.index_staff_number },
                        { "index_days_qty", calloff.index_days_qty },
                        { "index_days_number", calloff.index_days_number },
                        { "notesprice", calloff.notesprice },
                        { "totalprice", calloff.totalprice },
                        { "next_available", calloff.next_available },
                        { "hide_site_notes", calloff.hide_site_notes },
                        { "hide_spec_notes", calloff.hide_spec_notes },
                        { "reminder", calloff.reminder },
                        { "Reminder_Notes", calloff.Reminder_Notes },
                        { "Reminder_Repeat", calloff.Reminder_Repeat },
                        { "date_created", calloff.date_created },
                        { "requested_by", calloff.requested_by },
                        { "created_by", calloff.created_by },
                        { "note_count", calloff.note_count },
                        { "colours", calloff.colours },
                        { "job_notes", calloff.job_notes },
                        { "AM", calloff.AM },
                        { "ftc_staffid", calloff.ftc_staffid },
                        { "ftc_duration", calloff.ftc_duration },
                        { "ftc_start_time", calloff.ftc_start_time },
                        { "ftc_datescheduled", calloff.ftc_datescheduled },
                        { "ftc_status", calloff.ftc_status },
                    }
                );
            }

            return CreateExcelPackage("InvalidCalloffImportList.xlsx", items);
        }
    }
}
