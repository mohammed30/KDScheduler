using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.Plot_service_deleteds;

[Table("plot_service_deleted")]
public class Plot_service_deleted : Entity, IMustHaveTenant
{
    public int TenantId { get; set; }

    [Required]
    public virtual int ServiceID { get; set; }

    [Required]
    public virtual decimal Price { get; set; }

    [Required]
    public virtual int HouseId { get; set; }

    [Required]
    [StringLength(
        Plot_service_deletedConsts.Maxservice_nameLength,
        MinimumLength = Plot_service_deletedConsts.Minservice_nameLength
    )]
    public virtual string ServiceName { get; set; }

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
    public virtual DateTime Scheduled { get; set; }

    [Required]
    public virtual DateTime Completed { get; set; }

    [Required]
    public virtual decimal Sell { get; set; }

    [Required]
    public virtual decimal Time { get; set; }

    [Required]
    public virtual int calloffid_remove { get; set; }

    [StringLength(
        Plot_service_deletedConsts.MaxassignedLength,
        MinimumLength = Plot_service_deletedConsts.MinassignedLength
    )]
    public virtual string assigned { get; set; }

    [Required]
    public virtual int callref { get; set; }

    [Required]
    [StringLength(
        Plot_service_deletedConsts.MaxinisitalsLength,
        MinimumLength = Plot_service_deletedConsts.MininisitalsLength
    )]
    public virtual string Inisitals { get; set; }

    [Required]
    public virtual bool Permetre { get; set; }

    [Required]
    public virtual int Qty { get; set; }

    [Required]
    public virtual decimal UnitCost { get; set; }

    [Required]
    public virtual int QtyComplete { get; set; }

    [Required]
    public virtual bool Duplicated { get; set; }

    [Required]
    public virtual int OrigId { get; set; }
}
