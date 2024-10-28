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
using KDScheduler.Colour.Importing.Dto;

namespace KDScheduler.Colour
{
    public class ColoursListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportColoursDto>(localizationManager), IExcelDataReader<ImportColoursDto>
    {

        public List<ImportColoursDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportColoursDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var colours = new ImportColoursDto();

        try
        {
            colours.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(colours.id), exceptionMessage));
            colours.colour = GetRequiredValueFromRowOrNull(row, nameof(colours.colour), exceptionMessage);
            colours.rgb = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(colours.rgb), exceptionMessage));
            colours.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(colours.deleted), exceptionMessage));
            colours.special = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(colours.special), exceptionMessage));
            colours.last_update = GetOptionalValueFromRowOrNull<string>(row, nameof(colours.last_update), exceptionMessage);

        }
        catch (Exception exception)
        {
            colours.Exception = exception.Message;
        }

        return colours;
    }

}
}