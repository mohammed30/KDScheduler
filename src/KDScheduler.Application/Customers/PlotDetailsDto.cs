using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace KDScheduler.Customers
{
    public class PlotDetailsDto
    {
        public int Id { get; set; }
        public int? siteid { get; set; }
        public string plot_ref { get; set; }
        public int? houseid { get; set; }
        public int? plot_status { get; set; }
        public int? customerid { get; set; }
        public bool deleted { get; set; }
        public string house_name { get; set; }
        public string tmp { get; set; }
        public int? TenantId { get; set; }

        public string site_name { get; set; }
        public string Company { get; set; }
        public List<PlotColourDto> Colours { get; set; }
        public List<PlotServiceDto> Services { get; set; }

    }
}
