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
using KDScheduler.Site_Contacts.Importing.Dto;

namespace KDScheduler.Site_Contacts
{
    public class Site_ContactListExcelDataReader(ILocalizationManager localizationManager)
        : MiniExcelExcelImporterBase<ImportSite_ContactDto>(localizationManager), IExcelDataReader<ImportSite_ContactDto>
    {

        public List<ImportSite_ContactDto> GetEntitiesFromExcel(byte[] fileBytes)
    {
        return ProcessExcelFile(fileBytes, ProcessExcelRow);
    }

    private ImportSite_ContactDto ProcessExcelRow(dynamic row)
    {

        var exceptionMessage = new StringBuilder();
        var site_Contact = new ImportSite_ContactDto();

        try
        {
            site_Contact.id = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_Contact.id), exceptionMessage));
            site_Contact.siteID = Convert.ToInt32(GetRequiredValueFromRowOrNull(row, nameof(site_Contact.siteID), exceptionMessage));
            site_Contact.FullName = GetRequiredValueFromRowOrNull(row, nameof(site_Contact.FullName), exceptionMessage);
            site_Contact.position = GetRequiredValueFromRowOrNull(row, nameof(site_Contact.position), exceptionMessage);
            site_Contact.fax = GetRequiredValueFromRowOrNull(row, nameof(site_Contact.fax), exceptionMessage);
            site_Contact.notes = GetRequiredValueFromRowOrNull(row, nameof(site_Contact.notes), exceptionMessage);
            site_Contact.telephone = GetRequiredValueFromRowOrNull(row, nameof(site_Contact.telephone), exceptionMessage);
            site_Contact.deleted = Convert.ToBoolean(GetRequiredValueFromRowOrNull(row, nameof(site_Contact.deleted), exceptionMessage));
            site_Contact.email = GetOptionalValueFromRowOrNull<string>(row, nameof(site_Contact.email), exceptionMessage);

        }
        catch (Exception exception)
        {
            site_Contact.Exception = exception.Message;
        }

        return site_Contact;
    }

}
}