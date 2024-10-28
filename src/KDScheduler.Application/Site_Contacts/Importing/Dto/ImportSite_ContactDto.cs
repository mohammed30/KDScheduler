using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Site_Contacts.Dtos;

namespace KDScheduler.Site_Contacts.Importing.Dto
{
    [AutoMapTo(typeof(Site_Contact))]
    public class ImportSite_ContactDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int siteID { get; set; }
        public string FullName { get; set; }
        public string position { get; set; }
        public string fax { get; set; }
        public string notes { get; set; }
        public string telephone { get; set; }
        public bool deleted { get; set; }
        public string email { get; set; }

    }
}