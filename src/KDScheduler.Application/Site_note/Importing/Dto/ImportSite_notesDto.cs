using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Site_note.Dtos;

namespace KDScheduler.Site_note.Importing.Dto
{
    [AutoMapTo(typeof(Site_notes))]
    public class ImportSite_notesDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int siteid { get; set; }
        public string notes { get; set; }
        public int staffid { get; set; }
        public DateTime date { get; set; }
        public bool deleted { get; set; }
        public int callref { get; set; }
        public bool important { get; set; }

    }
}