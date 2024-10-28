using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Site_Contacts.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Site_Contacts
{
    public class InvalidSite_ContactExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportSite_ContactDto>
    {
        public FileDto ExportToFile(List<ImportSite_ContactDto> site_ContactList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var site_Contact in site_ContactList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", site_Contact.Exception},
                    {"id", site_Contact.id},
                    {"siteID", site_Contact.siteID},
                    {"FullName", site_Contact.FullName},
                    {"position", site_Contact.position},
                    {"fax", site_Contact.fax},
                    {"notes", site_Contact.notes},
                    {"telephone", site_Contact.telephone},
                    {"deleted", site_Contact.deleted},
                    {"email", site_Contact.email}
                });
        }

        return CreateExcelPackage("InvalidSite_ContactImportList.xlsx", items);
    }
}
}