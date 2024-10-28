using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Houses
{
    [Table("house")]
    public class House : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        [StringLength(HouseConsts.Maxhouse_nameLength, MinimumLength = HouseConsts.Minhouse_nameLength)]
        public virtual string house_name { get; set; }

        [Required]
        public virtual int customerid { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

    }
}