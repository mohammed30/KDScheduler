using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Maint_sub_services
{
    [Table("maint_sub_service")]
    public class Maint_sub_service : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int ID { get; set; }

        [Required]
        [StringLength(Maint_sub_serviceConsts.Maxsub_service_NameLength, MinimumLength = Maint_sub_serviceConsts.Minsub_service_NameLength)]
        public virtual string sub_service_Name { get; set; }

        [Required]
        [StringLength(Maint_sub_serviceConsts.MaxService_NameLength, MinimumLength = Maint_sub_serviceConsts.MinService_NameLength)]
        public virtual string Service_Name { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

    }
}