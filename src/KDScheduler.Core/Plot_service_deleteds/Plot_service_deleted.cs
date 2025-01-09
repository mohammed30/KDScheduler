using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.Plot_service_deleteds;

[Table("plot_service_deleted")]
public class Plot_service_deleted : Entity, IMustHaveTenant
{
    [Required]
    [Column("TenantId")]
    public int TenantId { get; set; }

    [Required]
    [Column("serviceID")]
    public int ServiceID { get; set; }

    [Required]
    [Column("price")]
    [Range(typeof(decimal), "0", "9999999999.99")]
    public decimal Price { get; set; }

    [Required]
    [Column("houseID")]
    public int HouseId { get; set; }

    [Required]
    [StringLength(20, MinimumLength = 1)]
    [Column("service_name")]
    public string ServiceName { get; set; }

    [Required]
    [Column("priority")]
    public int Priority { get; set; }

    [Required]
    [Column("plotid")]
    public int PlotId { get; set; }

    [Required]
    [Column("jobid")]
    public int JobId { get; set; }

    [Required]
    [Column("status")]
    public int Status { get; set; }

    [Required]
    [Column("siteid")]
    public int SiteId { get; set; }

    [Required]
    [Column("deleted")]
    public bool Deleted { get; set; }

    [Required]
    [Column("assignedid")]
    public int AssignedId { get; set; }

    [Required]
    [Column("scheduled")]
    public DateTime Scheduled { get; set; }

    [Required]
    [Column("completed")]
    public DateTime Completed { get; set; }

    [Required]
    [Column("sell")]
    [Range(typeof(decimal), "0", "9999999999.99")]
    public decimal Sell { get; set; }

    [Required]
    [Column("time")]
    [Range(typeof(decimal), "0", "9999.99")]
    public decimal Time { get; set; }

    [Required]
    [Column("calloffid_remove")]
    public int CallOffIdRemove { get; set; }

    [Column("assigned")]
    [StringLength(90, MinimumLength = 0)]
    public string Assigned { get; set; } // Nullable in DB

    [Required]
    [Column("callref")]
    public int CallRef { get; set; }

    [Required]
    [Column("inisitals")]
    [StringLength(10, MinimumLength = 1)]
    public string Inisitals { get; set; }

    [Required]
    [Column("permetre")]
    public bool Permetre { get; set; }

    [Required]
    [Column("qty")]
    public int Qty { get; set; }

    [Required]
    [Column("unit_cost")]
    [Range(typeof(decimal), "0", "9999999999.99")]
    public decimal UnitCost { get; set; }

    [Required]
    [Column("qty_complete")]
    public int QtyComplete { get; set; }

    [Required]
    [Column("duplicated")]
    public bool Duplicated { get; set; }

    [Required]
    [Column("origid")]
    public int OrigId { get; set; }
}
