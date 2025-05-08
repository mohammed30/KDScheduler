using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace KDScheduler.Customers
{
    public class CalloffForView
    {
        public int Id { get; set; }
        public int? siteid { get; set; }
        public int callref { get; set; }
        public int status { get; set; }
        public int deleted { get; set; }
        public string site_name { get; set; }
        public string datescheduled { get; set; }
        public string SiteNotes { get; set; }
        public string Company { get; set; }
        public string totalprice { get; set; }
        public string colours { get; set; }
        public string tabletnotes { get; set; }

    }
}
