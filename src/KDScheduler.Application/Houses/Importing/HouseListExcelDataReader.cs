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
using KDScheduler.Houses.Importing.Dto;

namespace KDScheduler.Houses
{
    public class HouseListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportHouseDto>(localizationManager), IExcelDataReader<ImportHouseDto>
    {

        public List<ImportHouseDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportHouseDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var house = new ImportHouseDto();

        try
        {
            house.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house.id), exceptionMessage));
            house.house_name = GetRequiredValueFromRowOrNull(row, nameof(house.house_name), exceptionMessage);
            house.customerid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house.customerid), exceptionMessage));
            house.siteid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house.siteid), exceptionMessage));
            house.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(house.deleted), exceptionMessage));

        }
        catch (Exception exception)
        {
            house.Exception = exception.Message;
        }

        return house;
    }

}
}