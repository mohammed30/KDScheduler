using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.CallOffServicePath;

public class CallOffService : Entity
{
    [Column("plotid")]
    public int PlotId { get; set; }

    [Column("plot_ref")]
    public string? PlotRef { get; set; }

    [Column("service_name")]
    public string? ServiceName { get; set; }

    [Column("callref")]
    public int CallRef { get; set; }

    [Column("deleted")]
    public bool Deleted { get; set; }

    [Column("status")]
    public int Status { get; set; }
}

public class SiteResult
{
    public string Company { get; set; }
    public string Site { get; set; }
    public string Site2 { get; set; }
}
