using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Jobs
{
    [Table("job")]
    public class Job : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual DateTime date_due { get; set; }

        [Required]
        public virtual DateTime date_entered { get; set; }

        [Required]
        public virtual DateTime date_complete { get; set; }

        [Required]
        public virtual int booked_by { get; set; }

        [Required]
        public virtual int staff_nominated { get; set; }

        [Required]
        public virtual int staff_completed { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        [StringLength(JobConsts.MaxrefLength, MinimumLength = JobConsts.MinrefLength)]
        public virtual string @ref { get; set; }

        [Required]
        [StringLength(JobConsts.MaxnotesLength, MinimumLength = JobConsts.MinnotesLength)]
        public virtual string notes { get; set; }

}
}