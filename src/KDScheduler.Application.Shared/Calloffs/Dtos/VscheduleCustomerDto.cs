using System;

namespace KDScheduler.Calloffs.Dtos
{
    public class VscheduleCustomerDto
    {
        public DateTime? DateScheduled { get; set; }
        public int StartTime { get; set; }
        public int Duration { get; set; }
        public string Company { get; set; }
        public int CustomerId { get; set; }
    }
}
