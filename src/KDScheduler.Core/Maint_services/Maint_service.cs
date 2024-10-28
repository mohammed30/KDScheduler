using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Maint_services
{
    [Table("maint_service")]
    public class Maint_service : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        [StringLength(Maint_serviceConsts.Maxservice_nameLength, MinimumLength = Maint_serviceConsts.Minservice_nameLength)]
        public virtual string service_name { get; set; }

        [Required]
        public virtual int priority { get; set; }

        [Required]
        public virtual bool include { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual bool permetre { get; set; }

        [Required]
        public virtual decimal unit_cost { get; set; }

        [Required]
        public virtual decimal unit_sell { get; set; }

        [Required]
        public virtual bool exclude_no { get; set; }

    }
}