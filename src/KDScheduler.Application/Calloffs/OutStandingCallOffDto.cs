using System;

namespace KDScheduler.CallOffs;

public class OutStandingCallOffDto
{

    public int CallOffNo { get; set; }
    public string Type { get; set; }
    public string Customer { get; set; }
    public string Site { get; set; }
    public string Plots { get; set; }
    public string Service { get; set; }
    public DateTime? Date { get; set; }
    public int Status { get; set; }
    public int TypeId { get; internal set; }
    public DateTime DateScheduled { get; internal set; }
    public int Id { get; internal set; }
    public int StartTime { get; internal set; }
    public double EndTime { get; internal set; }
    public DateTime EndDate { get; internal set; }
    public int Duration { get; internal set; }
    public int IndexStaffQty { get; internal set; }
    public string Staff { get; internal set; }
}
