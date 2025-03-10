using System;
using System.Collections.Generic;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.VCallOffService;

namespace KDScheduler.CallOffs;

public class UpdateCallOffParameters
{
    public CalloffDto Input { set; get; }
    public DateTime? ReminderDate { set; get; }
    public List<int> RemovedServices { set; get; }
    public List<VCalloffService> UpdatedServices { get; set; }
    public List<CalloffDto> Snags { get; set; }
}
