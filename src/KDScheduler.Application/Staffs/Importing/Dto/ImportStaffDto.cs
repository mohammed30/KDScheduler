using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Staffs.Dtos;

namespace KDScheduler.Staffs.Importing.Dto
{
    [AutoMapTo(typeof(Staff))]
    public class ImportStaffDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public string firstname { get; set; }
        public string lastname { get; set; }
        public string fullname { get; set; }
        public int status { get; set; }
        public string mobile { get; set; }
        public string email { get; set; }
        public string payrole_ref { get; set; }
        public string position { get; set; }
        public string username { get; set; }
        public string password { get; set; }
        public string title { get; set; }
        public int applicator { get; set; }
        public int admin { get; set; }
        public int holidays { get; set; }
        public decimal holidays_booked { get; set; }
        public decimal holidays_ill { get; set; }
        public string initials { get; set; }
        public DateTime started { get; set; }
        public DateTime ended { get; set; }
        public decimal wage { get; set; }
        public int wagetype { get; set; }
        public bool deleted { get; set; }

    }
}