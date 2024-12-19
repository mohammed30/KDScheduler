using System;
using System.Collections.Generic;
using System.Text;

namespace KDScheduler.Plots.Dtos
{
    public class GridDetailsDto
    {
        public string PlotRef { get; set; }
        public string HouseName { get; set; }
        public Dictionary<string, string> Services { get; set; } = new Dictionary<string, string>();
    }
}
