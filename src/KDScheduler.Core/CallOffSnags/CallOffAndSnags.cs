using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using KDScheduler.CallOffs;
using KDScheduler.Plots;

namespace KDScheduler.CallOffSnags;

[Table("CallOffSnags")]
public class CallOffAndSnags : Entity, IMustHaveTenant
{
    public int TenantId { get; set; }

    public int? OriginalCallRef { get; set; }
    public int? SnagCallRef { get; set; }

    public int OriginalCallOffId { get; set; }
    public int SnagCallOffId { get; set; }

    public virtual CallOff OriginalCallOff { get; set; }
    public virtual CallOff SnagCallOff { get; set; }
}

[Table("SnagPlots")]
public class CallOffAndSnagPlot : Entity
{
    public int PlotId { get; set; }

    [ForeignKey("CallOffAndSnags")]
    public int CallOffAndSnagsId { get; set; }

    public virtual CallOffAndSnags CallOffAndSnags { get; set; }
}

[Table("CallOffPlots")]
public class CallOffPlot : Entity
{
    [ForeignKey("CallOff")]
    public int CallOffId { get; set; }
    public virtual CallOff CallOff { get; set; }

    [ForeignKey("Plot")]
    public int PlotId { get; set; }
    public virtual Plot Plot { get; set; }
}
