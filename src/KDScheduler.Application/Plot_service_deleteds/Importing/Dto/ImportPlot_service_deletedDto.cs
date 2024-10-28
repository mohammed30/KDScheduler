using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Plot_service_deleteds.Dtos;

namespace KDScheduler.Plot_service_deleteds.Importing.Dto
{
    [AutoMapTo(typeof(Plot_service_deleted))]
    public class ImportPlot_service_deletedDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int serviceID { get; set; }
        public decimal price { get; set; }
        public int houseID { get; set; }
        public string service_name { get; set; }
        public int priority { get; set; }
        public int plotid { get; set; }
        public int jobid { get; set; }
        public int status { get; set; }
        public int siteid { get; set; }
        public bool deleted { get; set; }
        public int assignedid { get; set; }
        public DateTime scheduled { get; set; }
        public DateTime completed { get; set; }
        public decimal sell { get; set; }
        public decimal time { get; set; }
        public int calloffid_remove { get; set; }
        public string assigned { get; set; }
        public int callref { get; set; }
        public string inisitals { get; set; }
        public bool permetre { get; set; }
        public int qty { get; set; }
        public decimal unit_cost { get; set; }
        public int qty_complete { get; set; }
        public bool duplicated { get; set; }
        public int origid { get; set; }

    }
}