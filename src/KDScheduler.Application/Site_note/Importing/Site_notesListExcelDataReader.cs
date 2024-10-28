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
using KDScheduler.Site_note.Importing.Dto;

namespace KDScheduler.Site_note
{
    public class Site_notesListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportSite_notesDto>(localizationManager), IExcelDataReader<ImportSite_notesDto>
    {

        public List<ImportSite_notesDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportSite_notesDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var site_notes = new ImportSite_notesDto();

        try
        {
            site_notes.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_notes.id), exceptionMessage));
            site_notes.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_notes.siteid), exceptionMessage));
            site_notes.notes = GetRequiredValueFromRowOrNull(row, nameof(site_notes.notes), exceptionMessage);
            site_notes.staffid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_notes.staffid), exceptionMessage));
            site_notes.date = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(site_notes.date), exceptionMessage));
            site_notes.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site_notes.deleted), exceptionMessage));
            site_notes.callref = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_notes.callref), exceptionMessage));
            site_notes.important = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site_notes.important), exceptionMessage));

        }
        catch (Exception exception)
        {
            site_notes.Exception = exception.Message;
        }

        return site_notes;
    }

}
}