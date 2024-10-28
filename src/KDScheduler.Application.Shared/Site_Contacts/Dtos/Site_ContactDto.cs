using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Site_Contacts.Dtos
{
    public class Site_ContactDto : EntityDto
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