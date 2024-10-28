using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Jobs.Dtos
{
    public class CreateOrEditJobDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public DateTime date_due { get; set; }

        [Required]
        public DateTime date_entered { get; set; }

        [Required]
        public DateTime date_complete { get; set; }

        [Required]
        public int booked_by { get; set; }

        [Required]
        public int staff_nominated { get; set; }

        [Required]
        public int staff_completed { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        [StringLength(JobConsts.MaxrefLength, MinimumLength = JobConsts.MinrefLength)]
        public string @ref { get; set; }

    [Required]
    [StringLength(JobConsts.MaxnotesLength, MinimumLength = JobConsts.MinnotesLength)]
    public string notes { get; set; }

}
}