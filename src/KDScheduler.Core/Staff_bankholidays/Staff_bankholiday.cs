using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Staff_bankholidays
{
    [Table("staff_bankholiday")]
    public class Staff_bankholiday : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual DateTime fromdate { get; set; }

        [Required]
        public virtual DateTime todate { get; set; }

        [Required]
        [StringLength(Staff_bankholidayConsts.MaxdescriptionLength, MinimumLength = Staff_bankholidayConsts.MindescriptionLength)]
        public virtual string description { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

    }
}