using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Serials.Dtos
{
    public class CreateOrEditSerialDto : EntityDto<int?>
    {

        [Required]
        [StringLength(SerialConsts.MaxkeynameLength, MinimumLength = SerialConsts.MinkeynameLength)]
        public string keyname { get; set; }

        [Required]
        public int value { get; set; }

    }
}