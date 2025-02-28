using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.CallOffSnags;

[Table("CallOffSnags")]
public class CallOffAndSnags : Entity, IMustHaveTenant
{
    public int? OriginalCallRef { get; set; }
    public int? SnagCallRef { get; set; }

    public virtual ICollection<CallOffAndSnagPlot> PlotIds { get; set; } = [];

    public int TenantId { get; set; }
}

[Table("SnagPlots")]
public class CallOffAndSnagPlot : Entity
{
    public int PlotId { get; set; }

    [ForeignKey("CallOffAndSnags")]
    public int CallOffAndSnagsId { get; set; }

    public virtual CallOffAndSnags CallOffAndSnags { get; set; }
}
