using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.VCallOffService;

public class VCalloffService : Entity
{
    [Column("plot_ref")]
    public string PlotRef { get; set; }

    [Column("service_name")]
    public string ServiceName { get; set; }

    [Column("callref")]
    public int CallRef { get; set; }

    [Column("xxsel")]
    public int Xxsel { get; set; }

    [Column("status")]
    public int Status { get; set; }

    [Column("id")]
    public int Id { get; set; }

    [Column("qty")]
    public int Qty { get; set; }

    [Column("unit_cost")]
    public decimal UnitCost { get; set; }

    [Column("price")]
    public decimal Price { get; set; }

    [Column("xselstatus")]
    public int XselStatus { get; set; }

    [Column("scheduled")]
    public DateTime? Scheduled { get; set; }

    [Column("completed")]
    public DateTime? Completed { get; set; }

    [Column("assigned")]
    public string Assigned { get; set; }

    [Column("qty_complete")]
    public int QtyComplete { get; set; }

    [Column("duplicated")]
    public bool Duplicated { get; set; }

    [Column("plotid")]
    public int PlotId { get; set; }

    [Column("houseID")]
    public int HouseId { get; set; }

    [Column("last_update")]
    [Timestamp]
    public byte[] LastUpdate { get; set; }
}
