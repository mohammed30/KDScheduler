using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Reminder
{
    [Table("reminders")]
    public class Reminders : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int reference { get; set; }

        [Required]
        public virtual DateTime date { get; set; }

        [Required]
        [StringLength(RemindersConsts.MaxdescriptionLength, MinimumLength = RemindersConsts.MindescriptionLength)]
        public virtual string description { get; set; }

        [StringLength(RemindersConsts.MaxnotesLength, MinimumLength = RemindersConsts.MinnotesLength)]
        public virtual string notes { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual bool ignore { get; set; }

        [Required]
        public virtual bool remove { get; set; }

        public virtual bool repeat { get; set; }

        [Required]
        [StringLength(RemindersConsts.MaxtypeLength, MinimumLength = RemindersConsts.MintypeLength)]
        public virtual string type { get; set; }

    }
}