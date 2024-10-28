using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Audits.Dtos
{
    public class AuditDto : EntityDto
    {
        public int id { get; set; }

        public int siteid { get; set; }

        public int plotid { get; set; }

        public int callref { get; set; }

        public int calloffid { get; set; }

        public int staffid { get; set; }

        public string fullname { get; set; }

        public string description { get; set; }

        public DateTime date { get; set; }

        public int customerid { get; set; }

        public int type { get; set; }

        public string fulldescription { get; set; }

    }
}