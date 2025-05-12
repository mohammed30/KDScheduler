using Abp.Domain.Entities;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Abp.Domain.Entities;

namespace KDScheduler.Evidences
{
    [Table("Evidence")]
    public class Evidence : Entity, IMustHaveTenant
    {
        public int Id { get; set; }
        public int PlotId { get; set; }
        public string PlotName { get; set; }
        public string FilePath { get; set; }
        public DateTime CreatedAt { get; set; }
        public int TenantId { get; set; }
    }
}

