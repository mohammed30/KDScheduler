using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Colour.Dtos;

namespace KDScheduler.Colour.Importing.Dto
{
    [AutoMapTo(typeof(Colours))]
    public class ImportColoursDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public string colour { get; set; }
        public int rgb { get; set; }
        public bool deleted { get; set; }
        public bool special { get; set; }
        public string last_update { get; set; }

    }
}