using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Staff_holidays
{
    [Table("staff_holiday")]
    public class Staff_holiday : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int staffid { get; set; }

        [Required]
        public virtual DateTime fromdate { get; set; }

        [Required]
        public virtual DateTime todate { get; set; }

        [Required]
        public virtual int bankholidayid { get; set; }

        [Required]
        public virtual int type { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual int period { get; set; }

    }
}