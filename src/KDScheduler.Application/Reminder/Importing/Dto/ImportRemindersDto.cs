using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Reminder.Dtos;

namespace KDScheduler.Reminder.Importing.Dto
{
    [AutoMapTo(typeof(Reminders))]
    public class ImportRemindersDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int reference { get; set; }
        public DateTime date { get; set; }
        public string description { get; set; }
        public string notes { get; set; }
        public bool deleted { get; set; }
        public bool ignore { get; set; }
        public bool remove { get; set; }
        public bool repeat { get; set; }
        public string type { get; set; }

    }
}