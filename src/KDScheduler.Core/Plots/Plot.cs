using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using KDScheduler.CallOffSnags;

namespace KDScheduler.Plots;

[Table("plot")]
public class Plot : Entity, IMustHaveTenant
{
    public int TenantId { get; set; }

    public virtual int siteid { get; set; }

    public virtual string plot_ref { get; set; }

    public virtual int houseid { get; set; }

    public virtual int plot_status { get; set; }

    public virtual int customerid { get; set; }

    public virtual bool deleted { get; set; }

    public virtual string house_name { get; set; }

    public virtual int tmp { get; set; }

    public virtual ICollection<CallOffPlot> CallOffPlots { get; set; } = [];
}
