using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.VScheduleCustomer;

public class VscheduleCustomer : Entity
{
    [NotMapped]
    public override int Id
    {
        get => base.Id;
        set => base.Id = value;
    }

    [Column("datescheduled")]
    public DateTime? DateScheduled { get; set; }

    [Column("start_time")]
    public int StartTime { get; set; }

    [Column("duration")]
    public int Duration { get; set; }

    [Column("company")]
    public string Company { get; set; }

    [Column("customerid")]
    public int CustomerId { get; set; }
}
