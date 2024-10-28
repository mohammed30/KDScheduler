using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Customers
{
    [Table("customer")]
    public class Customer : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxcompanyLength, MinimumLength = CustomerConsts.MincompanyLength)]
        public virtual string company { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_1Length, MinimumLength = CustomerConsts.Minaddress_1Length)]
        public virtual string address_1 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_2Length, MinimumLength = CustomerConsts.Minaddress_2Length)]
        public virtual string address_2 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_3Length, MinimumLength = CustomerConsts.Minaddress_3Length)]
        public virtual string address_3 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_4Length, MinimumLength = CustomerConsts.Minaddress_4Length)]
        public virtual string address_4 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_5Length, MinimumLength = CustomerConsts.Minaddress_5Length)]
        public virtual string address_5 { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxtelephoneLength, MinimumLength = CustomerConsts.MintelephoneLength)]
        public virtual string telephone { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxmobileLength, MinimumLength = CustomerConsts.MinmobileLength)]
        public virtual string mobile { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxcontactLength, MinimumLength = CustomerConsts.MincontactLength)]
        public virtual string contact { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxemailLength, MinimumLength = CustomerConsts.MinemailLength)]
        public virtual string email { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxnotesLength, MinimumLength = CustomerConsts.MinnotesLength)]
        public virtual string notes { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxfaxLength, MinimumLength = CustomerConsts.MinfaxLength)]
        public virtual string fax { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

    }
}