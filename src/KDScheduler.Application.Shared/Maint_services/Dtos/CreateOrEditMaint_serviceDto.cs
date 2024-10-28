using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Maint_services.Dtos
{
    public class CreateOrEditMaint_serviceDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        [StringLength(Maint_serviceConsts.Maxservice_nameLength, MinimumLength = Maint_serviceConsts.Minservice_nameLength)]
        public string service_name { get; set; }

        [Required]
        public int priority { get; set; }

        [Required]
        public bool include { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public bool permetre { get; set; }

        [Required]
        public decimal unit_cost { get; set; }

        [Required]
        public decimal unit_sell { get; set; }

        [Required]
        public bool exclude_no { get; set; }

    }
}