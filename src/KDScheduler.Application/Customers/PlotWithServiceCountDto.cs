using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace KDScheduler.Customers
{
  
        public class PlotWithServiceCountDto
        {
            public int Id { get; set; }
            public int? SiteId { get; set; }
            public string PlotRef { get; set; }
            public int? HouseId { get; set; }
            public int? PlotStatus { get; set; }
            public int? CustomerId { get; set; }
            public bool? Deleted { get; set; }
            public string HouseName { get; set; }
            public bool? Tmp { get; set; }
            public int? TenantId { get; set; }
            public string SiteName { get; set; }
            public string Company { get; set; }
            public int ServiceCount { get; set; } 
        }
    }

