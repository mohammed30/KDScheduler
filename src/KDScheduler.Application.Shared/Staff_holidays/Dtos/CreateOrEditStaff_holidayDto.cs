using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staff_holidays.Dtos
{
    public class CreateOrEditStaff_holidayDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int staffid { get; set; }

        [Required]
        public DateTime fromdate { get; set; }

        [Required]
        public DateTime todate { get; set; }

        [Required]
        public int bankholidayid { get; set; }

        [Required]
        public int type { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public int period { get; set; }

    }
}