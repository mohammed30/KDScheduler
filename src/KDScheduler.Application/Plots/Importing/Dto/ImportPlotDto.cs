using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Plots.Dtos;

namespace KDScheduler.Plots.Importing.Dto
{
    [AutoMapTo(typeof(Plot))]
    public class ImportPlotDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int siteid { get; set; }
        public string plot_ref { get; set; }
        public int houseid { get; set; }
        public int plot_status { get; set; }
        public int customerid { get; set; }
        public bool deleted { get; set; }
        public string house_name { get; set; }
        public int tmp { get; set; }

    }
}