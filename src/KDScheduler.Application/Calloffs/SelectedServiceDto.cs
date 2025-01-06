using System;
using System.Collections.Generic;

namespace KDScheduler.CallOffs;

public class SelectedServiceDto
{
    public int Id { get; set; }
    public int Qty { get; set; }
    public int DoneQty { get; set; }
    public int Status { get; set; }
}

public class CompleteParams
{
    public int NewStatus { get; set; }
    public int CallRef { get; set; }
    public DateTime? DateComplete { get; set; }

    public List<SelectedServiceDto> SelectedServices { get; set; }
}
