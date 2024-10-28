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
using KDScheduler.Sites.Importing.Dto;

namespace KDScheduler.Sites
{
    public class SiteListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportSiteDto>(localizationManager), IExcelDataReader<ImportSiteDto>
    {

        public List<ImportSiteDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportSiteDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var site = new ImportSiteDto();

        try
        {
            site.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.id), exceptionMessage));
            site.customerid = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.customerid), exceptionMessage));
            site.company = GetRequiredValueFromRowOrNull(row, nameof(site.company), exceptionMessage);
            site.site_name = GetRequiredValueFromRowOrNull(row, nameof(site.site_name), exceptionMessage);
            site.site_address_1 = GetRequiredValueFromRowOrNull(row, nameof(site.site_address_1), exceptionMessage);
            site.site_address_2 = GetRequiredValueFromRowOrNull(row, nameof(site.site_address_2), exceptionMessage);
            site.site_address_3 = GetRequiredValueFromRowOrNull(row, nameof(site.site_address_3), exceptionMessage);
            site.site_address_4 = GetRequiredValueFromRowOrNull(row, nameof(site.site_address_4), exceptionMessage);
            site.site_address_5 = GetRequiredValueFromRowOrNull(row, nameof(site.site_address_5), exceptionMessage);
            site.site_status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.site_status), exceptionMessage));
            site.purchase_order = GetRequiredValueFromRowOrNull(row, nameof(site.purchase_order), exceptionMessage);
            site.payment_terms = GetRequiredValueFromRowOrNull(row, nameof(site.payment_terms), exceptionMessage);
            site.notes_site = GetRequiredValueFromRowOrNull(row, nameof(site.notes_site), exceptionMessage);
            site.notes_internal = GetRequiredValueFromRowOrNull(row, nameof(site.notes_internal), exceptionMessage);
            site.calloff_notice = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.calloff_notice), exceptionMessage));
            site.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site.deleted), exceptionMessage));
            site.date_start = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(site.date_start), exceptionMessage));
            site.date_complete = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(site.date_complete), exceptionMessage));
            site.status = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.status), exceptionMessage));
            site.complete = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.complete), exceptionMessage));
            site.createdby = GetRequiredValueFromRowOrNull(row, nameof(site.createdby), exceptionMessage);
            site.createddate = Convert.ToDateTime(GetRequiredValueFromRowOrNull(row, nameof(site.createddate), exceptionMessage));
            site.disable_no = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site.disable_no), exceptionMessage));
            site.validation1 = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.validation1), exceptionMessage));
            site.validation2 = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.validation2), exceptionMessage));
            site.validation3 = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.validation3), exceptionMessage));
            site.validation4 = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.validation4), exceptionMessage));
            site.notes_preplaster = GetRequiredValueFromRowOrNull(row, nameof(site.notes_preplaster), exceptionMessage);
            site.notes_ext_frames = GetRequiredValueFromRowOrNull(row, nameof(site.notes_ext_frames), exceptionMessage);
            site.notes_int_frames = GetRequiredValueFromRowOrNull(row, nameof(site.notes_int_frames), exceptionMessage);
            site.notes_Sanitary = GetRequiredValueFromRowOrNull(row, nameof(site.notes_Sanitary), exceptionMessage);
            site.notes_part_skiting = GetRequiredValueFromRowOrNull(row, nameof(site.notes_part_skiting), exceptionMessage);
            site.qslimit = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site.qslimit), exceptionMessage));
            site.Complete_Overide = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site.Complete_Overide), exceptionMessage));

        }
        catch (Exception exception)
        {
            site.Exception = exception.Message;
        }

        return site;
    }

}
}