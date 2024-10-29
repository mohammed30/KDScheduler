using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Abp.Domain.Entities.Auditing;

namespace KDScheduler.Sites
{
    [Table("site")]
    public class Site : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int customerid { get; set; }

        [Required]
        [StringLength(SiteConsts.MaxcompanyLength, MinimumLength = SiteConsts.MincompanyLength)]
        public virtual string company { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_nameLength, MinimumLength = SiteConsts.Minsite_nameLength)]
        public virtual string site_name { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxsite_address_1Length,
            MinimumLength = SiteConsts.Minsite_address_1Length
        )]
        public virtual string site_address_1 { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxsite_address_2Length,
            MinimumLength = SiteConsts.Minsite_address_2Length
        )]
        public virtual string site_address_2 { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxsite_address_3Length,
            MinimumLength = SiteConsts.Minsite_address_3Length
        )]
        public virtual string site_address_3 { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxsite_address_4Length,
            MinimumLength = SiteConsts.Minsite_address_4Length
        )]
        public virtual string site_address_4 { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxsite_address_5Length,
            MinimumLength = SiteConsts.Minsite_address_5Length
        )]
        public virtual string site_address_5 { get; set; }

        [Required]
        public virtual int site_status { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxpurchase_orderLength,
            MinimumLength = SiteConsts.Minpurchase_orderLength
        )]
        public virtual string purchase_order { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxpayment_termsLength,
            MinimumLength = SiteConsts.Minpayment_termsLength
        )]
        public virtual string payment_terms { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_siteLength,
            MinimumLength = SiteConsts.Minnotes_siteLength
        )]
        public virtual string notes_site { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_internalLength,
            MinimumLength = SiteConsts.Minnotes_internalLength
        )]
        public virtual string notes_internal { get; set; }

        [Required]
        public virtual int calloff_notice { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual DateTime date_start { get; set; }

        [Required]
        public virtual DateTime date_complete { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        public virtual int complete { get; set; }

        [Required]
        [StringLength(SiteConsts.MaxcreatedbyLength, MinimumLength = SiteConsts.MincreatedbyLength)]
        public virtual string createdby { get; set; }

        [Required]
        public virtual DateTime createddate { get; set; }

        [Required]
        public virtual bool disable_no { get; set; }

        [Required]
        public virtual int validation1 { get; set; }

        [Required]
        public virtual int validation2 { get; set; }

        [Required]
        public virtual int validation3 { get; set; }

        [Required]
        public virtual int validation4 { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_preplasterLength,
            MinimumLength = SiteConsts.Minnotes_preplasterLength
        )]
        public virtual string notes_preplaster { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_ext_framesLength,
            MinimumLength = SiteConsts.Minnotes_ext_framesLength
        )]
        public virtual string notes_ext_frames { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_int_framesLength,
            MinimumLength = SiteConsts.Minnotes_int_framesLength
        )]
        public virtual string notes_int_frames { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_SanitaryLength,
            MinimumLength = SiteConsts.Minnotes_SanitaryLength
        )]
        public virtual string notes_Sanitary { get; set; }

        [Required]
        [StringLength(
            SiteConsts.Maxnotes_part_skitingLength,
            MinimumLength = SiteConsts.Minnotes_part_skitingLength
        )]
        public virtual string notes_part_skiting { get; set; }

        [Required]
        public virtual int qslimit { get; set; }

        [Required]
        public virtual bool Complete_Overide { get; set; }
    }
}
