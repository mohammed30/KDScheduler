using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Staff_bankholidays.Dtos;

namespace KDScheduler.Staff_bankholidays.Importing.Dto
{
    [AutoMapTo(typeof(Staff_bankholiday))]
    public class ImportStaff_bankholidayDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public DateTime fromdate { get; set; }
        public DateTime todate { get; set; }
        public string description { get; set; }
        public bool deleted { get; set; }

    }
}