using Abp.Domain.Entities;
using System;
using System.ComponentModel.DataAnnotations.Schema;


namespace KDScheduler
{
    public class VSiteNotes : Entity
    {
        [Column("staff")]
        public string Staff { get; set; }
        [Column("id")]  
        public int? Id { get; set; }
        [Column("siteid")]
        public int? SiteId { get; set; }
        [Column("notes")]
        public string Notes { get; set; }
        [Column("staffid")]
        public int? StaffId { get; set; }
        [Column("date")]
        public DateTime? Date { get; set; }
        [Column("deleted")]
        public bool Deleted { get; set; }
        [Column("callref")]
        public int CallRef { get; set; }
        [Column("important")]
        public bool? Important { get; set; }

        [Column("expire_date")]
        public DateTime? ExpireDate { get; set; }
    }
}
