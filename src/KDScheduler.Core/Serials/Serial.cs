using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Serials
{
    [Table("serial")]
    public class Serial : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        [StringLength(SerialConsts.MaxkeynameLength, MinimumLength = SerialConsts.MinkeynameLength)]
        public virtual string keyname { get; set; }

        [Required]
        public virtual int value { get; set; }

    }
}