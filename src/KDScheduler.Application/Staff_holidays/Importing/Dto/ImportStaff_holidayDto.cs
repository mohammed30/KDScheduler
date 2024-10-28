using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Staff_holidays.Dtos;

namespace KDScheduler.Staff_holidays.Importing.Dto
{
    [AutoMapTo(typeof(Staff_holiday))]
    public class ImportStaff_holidayDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int staffid { get; set; }
        public DateTime fromdate { get; set; }
        public DateTime todate { get; set; }
        public int bankholidayid { get; set; }
        public int type { get; set; }
        public bool deleted { get; set; }
        public int period { get; set; }

    }
}