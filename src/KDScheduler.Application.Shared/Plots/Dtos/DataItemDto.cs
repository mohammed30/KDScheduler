using System;
using System.Collections.Generic;
using System.Text;

namespace KDScheduler.Plots.Dtos
{
    public class DataItemDto
    {
        public DateTime? Scheduled { get; set; }
        public int CallRef { get; set; }
        public decimal price { get; set; }
        public int noteCount { get; set; }
        public int status { get; set; }
    }
}
