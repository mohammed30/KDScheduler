using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Customers.Dtos
{
    public class CreateOrEditCustomerDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxcompanyLength, MinimumLength = CustomerConsts.MincompanyLength)]
        public string company { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_1Length, MinimumLength = CustomerConsts.Minaddress_1Length)]
        public string address_1 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_2Length, MinimumLength = CustomerConsts.Minaddress_2Length)]
        public string address_2 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_3Length, MinimumLength = CustomerConsts.Minaddress_3Length)]
        public string address_3 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_4Length, MinimumLength = CustomerConsts.Minaddress_4Length)]
        public string address_4 { get; set; }

        [Required]
        [StringLength(CustomerConsts.Maxaddress_5Length, MinimumLength = CustomerConsts.Minaddress_5Length)]
        public string address_5 { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxtelephoneLength, MinimumLength = CustomerConsts.MintelephoneLength)]
        public string telephone { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxmobileLength, MinimumLength = CustomerConsts.MinmobileLength)]
        public string mobile { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxcontactLength, MinimumLength = CustomerConsts.MincontactLength)]
        public string contact { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxemailLength, MinimumLength = CustomerConsts.MinemailLength)]
        public string email { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxnotesLength, MinimumLength = CustomerConsts.MinnotesLength)]
        public string notes { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        [StringLength(CustomerConsts.MaxfaxLength, MinimumLength = CustomerConsts.MinfaxLength)]
        public string fax { get; set; }

        [Required]
        public bool deleted { get; set; }

    }
}