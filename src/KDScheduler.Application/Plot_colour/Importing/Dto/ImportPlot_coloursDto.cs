using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Plot_colour.Dtos;

namespace KDScheduler.Plot_colour.Importing.Dto
{
    [AutoMapTo(typeof(Plot_colours))]
    public class ImportPlot_coloursDto : ImportFromExcelDto
    {
        public int ID { get; set; }
        public string Service_name { get; set; }
        public string Sub_Service_Name { get; set; }
        public int Colour_ID { get; set; }
        public int plotid { get; set; }

    }
}