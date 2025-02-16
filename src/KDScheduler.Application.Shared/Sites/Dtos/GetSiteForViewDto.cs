using KDScheduler.Site_Contacts.Dtos;
using System;

namespace KDScheduler.Sites.Dtos
{
    public class GetSiteForViewDto
    {
        public SiteDto Site { get; set; }
        //public Site_ContactDto Site_Contact { get; set; }
        public string FormattedDateStart => Site.date_start == DateTime.MinValue ? "" : Site.date_start.ToString("yyyy-MM-dd");
        public string FormattedDateComplete => Site.date_complete == DateTime.MinValue ? "" : Site.date_complete.ToString("yyyy-MM-dd");

    }
}