using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Audits.Dtos;

namespace KDScheduler.Audits.Importing.Dto
{
    [AutoMapTo(typeof(Audit))]
    public class ImportAuditDto : ImportFromExcelDto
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