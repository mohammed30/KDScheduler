using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;

namespace KDScheduler.Site_Contacts
{
    [Table("site_Contact")]
    public class Site_Contact : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int siteID { get; set; }

        [Required]
        [StringLength(
            Site_ContactConsts.MaxFullNameLength,
            MinimumLength = Site_ContactConsts.MinFullNameLength
        )]
        public virtual string FullName { get; set; }

        [Required]
        [StringLength(
            Site_ContactConsts.MaxpositionLength,
            MinimumLength = Site_ContactConsts.MinpositionLength
        )]
        public virtual string position { get; set; }

        [Required]
        [StringLength(
            Site_ContactConsts.MaxfaxLength,
            MinimumLength = Site_ContactConsts.MinfaxLength
        )]
        public virtual string fax { get; set; }

        [Required]
        [StringLength(
            Site_ContactConsts.MaxnotesLength,
            MinimumLength = Site_ContactConsts.MinnotesLength
        )]
        public virtual string notes { get; set; }

        [Required]
        [StringLength(
            Site_ContactConsts.MaxtelephoneLength,
            MinimumLength = Site_ContactConsts.MintelephoneLength
        )]
        public virtual string telephone { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [StringLength(
            Site_ContactConsts.MaxemailLength,
            MinimumLength = Site_ContactConsts.MinemailLength
        )]
        public virtual string email { get; set; }
    }
}
