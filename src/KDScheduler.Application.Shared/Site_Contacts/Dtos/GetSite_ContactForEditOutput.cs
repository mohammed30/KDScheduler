using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Site_Contacts.Dtos
{
    public class GetSite_ContactForEditOutput
    {
        public CreateOrEditSite_ContactDto Site_Contact { get; set; }

    }
}