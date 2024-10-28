using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Maint_sub_services.Dtos
{
    public class CreateOrEditMaint_sub_serviceDto : EntityDto<int?>
    {

        [Required]
        public int ID { get; set; }

        [Required]
        [StringLength(Maint_sub_serviceConsts.Maxsub_service_NameLength, MinimumLength = Maint_sub_serviceConsts.Minsub_service_NameLength)]
        public string sub_service_Name { get; set; }

        [Required]
        [StringLength(Maint_sub_serviceConsts.MaxService_NameLength, MinimumLength = Maint_sub_serviceConsts.MinService_NameLength)]
        public string Service_Name { get; set; }

        [Required]
        public bool deleted { get; set; }

    }
}