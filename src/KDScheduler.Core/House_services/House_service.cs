using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.House_services
{
    [Table("house_service")]
    public class House_service : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int serviceID { get; set; }

        [Required]
        public virtual decimal price { get; set; }

        [Required]
        public virtual int houseID { get; set; }

        [Required]
        [StringLength(House_serviceConsts.Maxservice_nameLength, MinimumLength = House_serviceConsts.Minservice_nameLength)]
        public virtual string service_name { get; set; }

        [Required]
        public virtual int priority { get; set; }

        [Required]
        public virtual decimal sell { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual decimal time { get; set; }

        [Required]
        public virtual bool permetre { get; set; }

        [Required]
        public virtual int qty { get; set; }

        [Required]
        public virtual decimal unit_cost { get; set; }

        [Required]
        public virtual decimal unit_sell { get; set; }

    }
}