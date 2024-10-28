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
using KDScheduler.Maint_sub_services.Importing.Dto;

namespace KDScheduler.Maint_sub_services
{
    public class Maint_sub_serviceListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportMaint_sub_serviceDto>(localizationManager), IExcelDataReader<ImportMaint_sub_serviceDto>
    {

        public List<ImportMaint_sub_serviceDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportMaint_sub_serviceDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var maint_sub_service = new ImportMaint_sub_serviceDto();

        try
        {
            maint_sub_service.ID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(maint_sub_service.ID), exceptionMessage));
            maint_sub_service.sub_service_Name = GetRequiredValueFromRowOrNull(row, nameof(maint_sub_service.sub_service_Name), exceptionMessage);
            maint_sub_service.Service_Name = GetRequiredValueFromRowOrNull(row, nameof(maint_sub_service.Service_Name), exceptionMessage);
            maint_sub_service.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(maint_sub_service.deleted), exceptionMessage));

        }
        catch (Exception exception)
        {
            maint_sub_service.Exception = exception.Message;
        }

        return maint_sub_service;
    }

}
}