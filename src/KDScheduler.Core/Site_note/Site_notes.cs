using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Site_note
{
    [Table("site_notes")]
    public class Site_notes : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        [StringLength(Site_notesConsts.MaxnotesLength, MinimumLength = Site_notesConsts.MinnotesLength)]
        public virtual string notes { get; set; }

        [Required]
        public virtual int staffid { get; set; }

        [Required]
        public virtual DateTime date { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual int callref { get; set; }

        [Required]
        public virtual bool important { get; set; }

    }
}