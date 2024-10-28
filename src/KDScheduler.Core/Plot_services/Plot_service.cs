using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Plot_services
{
    [Table("plot_service")]
    public class Plot_service : Entity, IMustHaveTenant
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
        [StringLength(Plot_serviceConsts.Maxservice_nameLength, MinimumLength = Plot_serviceConsts.Minservice_nameLength)]
        public virtual string service_name { get; set; }

        [Required]
        public virtual int priority { get; set; }

        [Required]
        public virtual int plotid { get; set; }

        [Required]
        public virtual int jobid { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual int assignedid { get; set; }

        [Required]
        public virtual DateTime scheduled { get; set; }

        [Required]
        public virtual DateTime completed { get; set; }

        [Required]
        public virtual decimal sell { get; set; }

        [Required]
        public virtual decimal time { get; set; }

        [Required]
        public virtual int calloffid_remove { get; set; }

        [StringLength(Plot_serviceConsts.MaxassignedLength, MinimumLength = Plot_serviceConsts.MinassignedLength)]
        public virtual string assigned { get; set; }

        [Required]
        public virtual int callref { get; set; }

        [Required]
        [StringLength(Plot_serviceConsts.MaxinisitalsLength, MinimumLength = Plot_serviceConsts.MininisitalsLength)]
        public virtual string inisitals { get; set; }

        [Required]
        public virtual bool permetre { get; set; }

        [Required]
        public virtual int qty { get; set; }

        [Required]
        public virtual decimal unit_cost { get; set; }

        [Required]
        public virtual int qty_complete { get; set; }

        [Required]
        public virtual bool duplicated { get; set; }

        [StringLength(Plot_serviceConsts.Maxlast_updateLength, MinimumLength = Plot_serviceConsts.Minlast_updateLength)]
        public virtual string last_update { get; set; }

    }
}