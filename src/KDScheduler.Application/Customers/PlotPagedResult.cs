using System;
using System.Collections.Generic;
using System.Text;

namespace KDScheduler.Customers
{
    public class PlotPagedResult<T>
    {
        public int TotalCount { get; set; }
        public List<T> Data { get; set; }
        public string ExtraInfo { get; set; } 
    }
}
