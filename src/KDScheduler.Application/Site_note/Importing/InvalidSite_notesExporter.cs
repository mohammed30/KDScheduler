using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Site_note.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Site_note
{
    public class InvalidSite_notesExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportSite_notesDto>
    {
        public FileDto ExportToFile(List<ImportSite_notesDto> site_notesList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var site_notes in site_notesList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", site_notes.Exception},
                    {"id", site_notes.id},
                    {"siteid", site_notes.siteid},
                    {"notes", site_notes.notes},
                    {"staffid", site_notes.staffid},
                    {"date", site_notes.date},
                    {"deleted", site_notes.deleted},
                    {"callref", site_notes.callref},
                    {"important", site_notes.important}
                });
        }

        return CreateExcelPackage("InvalidSite_notesImportList.xlsx", items);
    }
}
}