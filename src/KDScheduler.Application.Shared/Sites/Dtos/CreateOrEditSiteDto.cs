using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Sites.Dtos
{
    public class CreateOrEditSiteDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int customerid { get; set; }

        [Required]
        [StringLength(SiteConsts.MaxcompanyLength, MinimumLength = SiteConsts.MincompanyLength)]
        public string company { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_nameLength, MinimumLength = SiteConsts.Minsite_nameLength)]
        public string site_name { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_address_1Length, MinimumLength = SiteConsts.Minsite_address_1Length)]
        public string site_address_1 { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_address_2Length, MinimumLength = SiteConsts.Minsite_address_2Length)]
        public string site_address_2 { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_address_3Length, MinimumLength = SiteConsts.Minsite_address_3Length)]
        public string site_address_3 { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_address_4Length, MinimumLength = SiteConsts.Minsite_address_4Length)]
        public string site_address_4 { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxsite_address_5Length, MinimumLength = SiteConsts.Minsite_address_5Length)]
        public string site_address_5 { get; set; }

        [Required]
        public int site_status { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxpurchase_orderLength, MinimumLength = SiteConsts.Minpurchase_orderLength)]
        public string purchase_order { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxpayment_termsLength, MinimumLength = SiteConsts.Minpayment_termsLength)]
        public string payment_terms { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_siteLength, MinimumLength = SiteConsts.Minnotes_siteLength)]
        public string notes_site { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_internalLength, MinimumLength = SiteConsts.Minnotes_internalLength)]
        public string notes_internal { get; set; }

        [Required]
        public int calloff_notice { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public DateTime date_start { get; set; }

        [Required]
        public DateTime date_complete { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        public int complete { get; set; }

        [Required]
        [StringLength(SiteConsts.MaxcreatedbyLength, MinimumLength = SiteConsts.MincreatedbyLength)]
        public string createdby { get; set; }

        [Required]
        public DateTime createddate { get; set; }

        [Required]
        public bool disable_no { get; set; }

        [Required]
        public int validation1 { get; set; }

        [Required]
        public int validation2 { get; set; }

        [Required]
        public int validation3 { get; set; }

        [Required]
        public int validation4 { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_preplasterLength, MinimumLength = SiteConsts.Minnotes_preplasterLength)]
        public string notes_preplaster { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_ext_framesLength, MinimumLength = SiteConsts.Minnotes_ext_framesLength)]
        public string notes_ext_frames { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_int_framesLength, MinimumLength = SiteConsts.Minnotes_int_framesLength)]
        public string notes_int_frames { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_SanitaryLength, MinimumLength = SiteConsts.Minnotes_SanitaryLength)]
        public string notes_Sanitary { get; set; }

        [Required]
        [StringLength(SiteConsts.Maxnotes_part_skitingLength, MinimumLength = SiteConsts.Minnotes_part_skitingLength)]
        public string notes_part_skiting { get; set; }

        [Required]
        public int qslimit { get; set; }

        [Required]
        public bool Complete_Overide { get; set; }

    }
}