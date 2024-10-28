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
using KDScheduler.Serials.Importing.Dto;

namespace KDScheduler.Serials
{
    public class SerialListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportSerialDto>(localizationManager), IExcelDataReader<ImportSerialDto>
    {

        public List<ImportSerialDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportSerialDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var serial = new ImportSerialDto();

        try
        {
            serial.keyname = GetRequiredValueFromRowOrNull(row, nameof(serial.keyname), exceptionMessage);
            serial.value = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(serial.value), exceptionMessage));

        }
        catch (Exception exception)
        {
            serial.Exception = exception.Message;
        }

        return serial;
    }

}
}