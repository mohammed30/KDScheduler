using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staff_bankholidays.Dtos
{
    public class CreateOrEditStaff_bankholidayDto : EntityDto<int?>
    {

        //[Required]
     //   public int id { get; set; }

        [Required]
        public DateTime fromdate { get; set; }

        [Required]
        public DateTime todate { get; set; }

        [Required]
        [StringLength(Staff_bankholidayConsts.MaxdescriptionLength, MinimumLength = Staff_bankholidayConsts.MindescriptionLength)]
        public string description { get; set; }

        [Required]
        public bool deleted { get; set; }

    }
}