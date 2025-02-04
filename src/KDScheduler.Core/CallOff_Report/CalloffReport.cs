using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.CallOff_Report;

[Keyless]
[Table("calloff_report")]
public class CallOffReport : Entity
{
    [Column("house_name")]
    public string HouseName { get; set; }

    [Column("plot_ref")]
    public string PlotRef { get; set; }

    [Column("id")]
    public int Id { get; set; }

    [Column("staff")]
    public string Staff { get; set; }

    [Column("datescheduled")]
    public DateTime? DateScheduled { get; set; }

    [Column("callref")]
    public int CallRef { get; set; }

    [Column("status")]
    public int? Status { get; set; }

    [Column("qty")]
    public int? Qty { get; set; }

    [Column("unit_cost")]
    public decimal? UnitCost { get; set; }

    [Column("service_name")]
    public string ServiceName { get; set; }

    [Column("priority")]
    public int? Priority { get; set; }
}
