using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Audits
{
    [Table("audit")]
    public class Audit : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        public virtual int plotid { get; set; }

        [Required]
        public virtual int callref { get; set; }

        [Required]
        public virtual int calloffid { get; set; }

        [Required]
        public virtual int staffid { get; set; }

        [Required]
        [StringLength(AuditConsts.MaxfullnameLength, MinimumLength = AuditConsts.MinfullnameLength)]
        public virtual string fullname { get; set; }

        [Required]
        [StringLength(AuditConsts.MaxdescriptionLength, MinimumLength = AuditConsts.MindescriptionLength)]
        public virtual string description { get; set; }

        [Required]
        public virtual DateTime date { get; set; }

        [Required]
        public virtual int customerid { get; set; }

        [Required]
        public virtual int type { get; set; }

        [StringLength(AuditConsts.MaxfulldescriptionLength, MinimumLength = AuditConsts.MinfulldescriptionLength)]
        public virtual string fulldescription { get; set; }

    }
}