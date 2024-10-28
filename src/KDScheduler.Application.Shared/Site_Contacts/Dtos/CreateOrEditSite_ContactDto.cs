using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Site_Contacts.Dtos
{
    public class CreateOrEditSite_ContactDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int siteID { get; set; }

        [Required]
        [StringLength(Site_ContactConsts.MaxFullNameLength, MinimumLength = Site_ContactConsts.MinFullNameLength)]
        public string FullName { get; set; }

        [Required]
        [StringLength(Site_ContactConsts.MaxpositionLength, MinimumLength = Site_ContactConsts.MinpositionLength)]
        public string position { get; set; }

        [Required]
        [StringLength(Site_ContactConsts.MaxfaxLength, MinimumLength = Site_ContactConsts.MinfaxLength)]
        public string fax { get; set; }

        [Required]
        [StringLength(Site_ContactConsts.MaxnotesLength, MinimumLength = Site_ContactConsts.MinnotesLength)]
        public string notes { get; set; }

        [Required]
        [StringLength(Site_ContactConsts.MaxtelephoneLength, MinimumLength = Site_ContactConsts.MintelephoneLength)]
        public string telephone { get; set; }

        [Required]
        public bool deleted { get; set; }

        [StringLength(Site_ContactConsts.MaxemailLength, MinimumLength = Site_ContactConsts.MinemailLength)]
        public string email { get; set; }

    }
}