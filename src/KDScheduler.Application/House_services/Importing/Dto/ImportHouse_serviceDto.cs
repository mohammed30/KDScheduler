using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.House_services.Dtos;

namespace KDScheduler.House_services.Importing.Dto
{
    [AutoMapTo(typeof(House_service))]
    public class ImportHouse_serviceDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public int serviceID { get; set; }
        public decimal price { get; set; }
        public int houseID { get; set; }
        public string service_name { get; set; }
        public int priority { get; set; }
        public decimal sell { get; set; }
        public bool deleted { get; set; }
        public decimal time { get; set; }
        public bool permetre { get; set; }
        public int qty { get; set; }
        public decimal unit_cost { get; set; }
        public decimal unit_sell { get; set; }

    }
}