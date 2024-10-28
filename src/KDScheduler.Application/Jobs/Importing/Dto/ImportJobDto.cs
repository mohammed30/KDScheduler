using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Jobs.Dtos;

namespace KDScheduler.Jobs.Importing.Dto
{
    [AutoMapTo(typeof(Job))]
    public class ImportJobDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public DateTime date_due { get; set; }
        public DateTime date_entered { get; set; }
        public DateTime date_complete { get; set; }
        public int booked_by { get; set; }
        public int staff_nominated { get; set; }
        public int staff_completed { get; set; }
        public int status { get; set; }
        public string @ref { get; set; }
    public string notes { get; set; }

}
}