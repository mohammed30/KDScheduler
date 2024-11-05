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
using KDScheduler.Maint_services.Importing.Dto;

namespace KDScheduler.Maint_services
{
    public class Maint_serviceListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportMaint_serviceDto>(localizationManager), IExcelDataReader<ImportMaint_serviceDto>
    {

        public List<ImportMaint_serviceDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportMaint_serviceDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var maint_service = new ImportMaint_serviceDto();

        try
        {
            maint_service.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(maint_service.id), exceptionMessage));
            maint_service.service_name = GetRequiredValueFromRowOrNull(row, nameof(maint_service.service_name), exceptionMessage);
            maint_service.priority = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(maint_service.priority), exceptionMessage));
            maint_service.include = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(maint_service.include), exceptionMessage));
            maint_service.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(maint_service.deleted), exceptionMessage));
            maint_service.permetre = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(maint_service.permetre), exceptionMessage));
            maint_service.unit_cost = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(maint_service.unit_cost), exceptionMessage));
            maint_service.unit_sell = Convert.ToDecimal(GetRequiredValueFromRowOrNull(row, nameof(maint_service.unit_sell), exceptionMessage));
            maint_service.exclude_no = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(maint_service.exclude_no), exceptionMessage));

        }
        catch (Exception exception)
        {
            maint_service.Exception = exception.Message;
        }

        return maint_service;
    }

}
}