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
using KDScheduler.House_services.Importing.Dto;

namespace KDScheduler.House_services
{
    public class House_serviceListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportHouse_serviceDto>(localizationManager), IExcelDataReader<ImportHouse_serviceDto>
    {

        public List<ImportHouse_serviceDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportHouse_serviceDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var house_service = new ImportHouse_serviceDto();

        try
        {
            house_service.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house_service.id), exceptionMessage));
            house_service.serviceID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house_service.serviceID), exceptionMessage));
            house_service.price = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(house_service.price), exceptionMessage));
            house_service.houseID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house_service.houseID), exceptionMessage));
            house_service.service_name = GetRequiredValueFromRowOrNull(row, nameof(house_service.service_name), exceptionMessage);
            house_service.priority = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house_service.priority), exceptionMessage));
            house_service.sell = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(house_service.sell), exceptionMessage));
            house_service.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(house_service.deleted), exceptionMessage));
            house_service.time = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(house_service.time), exceptionMessage));
            house_service.permetre = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(house_service.permetre), exceptionMessage));
            house_service.qty = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(house_service.qty), exceptionMessage));
            house_service.unit_cost = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(house_service.unit_cost), exceptionMessage));
            house_service.unit_sell = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(house_service.unit_sell), exceptionMessage));

        }
        catch (Exception exception)
        {
            house_service.Exception = exception.Message;
        }

        return house_service;
    }

}
}