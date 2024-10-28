using System.Collections.Generic;
using Abp.Collections.Extensions;
using KDScheduler.Sites.Importing.Dto;
using KDScheduler.DataExporting.Excel.MiniExcel;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Dto;
using KDScheduler.Storage;

namespace KDScheduler.Sites
{
    public class InvalidSiteExporter(ITempFileCacheManager tempFileCacheManager)
        : MiniExcelExcelExporterBase(tempFileCacheManager), IExcelInvalidEntityExporter<ImportSiteDto>
    {
        public FileDto ExportToFile(List<ImportSiteDto> siteList)
    {
        var items = new List<Dictionary<string, object>>();

        foreach (var site in siteList)
        {
            items.Add(new Dictionary<string, object>()
                {
                    {"Refuse Reason", site.Exception},
                    {"id", site.id},
                    {"customerid", site.customerid},
                    {"company", site.company},
                    {"site_name", site.site_name},
                    {"site_address_1", site.site_address_1},
                    {"site_address_2", site.site_address_2},
                    {"site_address_3", site.site_address_3},
                    {"site_address_4", site.site_address_4},
                    {"site_address_5", site.site_address_5},
                    {"site_status", site.site_status},
                    {"purchase_order", site.purchase_order},
                    {"payment_terms", site.payment_terms},
                    {"notes_site", site.notes_site},
                    {"notes_internal", site.notes_internal},
                    {"calloff_notice", site.calloff_notice},
                    {"deleted", site.deleted},
                    {"date_start", site.date_start},
                    {"date_complete", site.date_complete},
                    {"status", site.status},
                    {"complete", site.complete},
                    {"createdby", site.createdby},
                    {"createddate", site.createddate},
                    {"disable_no", site.disable_no},
                    {"validation1", site.validation1},
                    {"validation2", site.validation2},
                    {"validation3", site.validation3},
                    {"validation4", site.validation4},
                    {"notes_preplaster", site.notes_preplaster},
                    {"notes_ext_frames", site.notes_ext_frames},
                    {"notes_int_frames", site.notes_int_frames},
                    {"notes_Sanitary", site.notes_Sanitary},
                    {"notes_part_skiting", site.notes_part_skiting},
                    {"qslimit", site.qslimit},
                    {"Complete_Overide", site.Complete_Overide}
                });
        }

        return CreateExcelPackage("InvalidSiteImportList.xlsx", items);
    }
}
}