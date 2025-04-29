using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace KDScheduler.Customers
{
    public class PlotColourDto
    {
        public int ID { get; set; }
        public string Service_name { get; set; }
        public string Sub_Service_Name { get; set; }
        public int Colour_ID { get; set; }
        public int plotid { get; set; }
        public int? TenantId { get; set; }
        public string ColourName { get; set; }
        //public string RGB { get; set; }
        public string RGB { get; set; } 

    }
}
