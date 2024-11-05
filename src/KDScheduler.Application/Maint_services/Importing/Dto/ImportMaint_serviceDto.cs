using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Maint_services.Dtos;

namespace KDScheduler.Maint_services.Importing.Dto
{
    [AutoMapTo(typeof(Maint_service))]
    public class ImportMaint_serviceDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public string service_name { get; set; }
        public int priority { get; set; }
        public bool include { get; set; }
        public bool deleted { get; set; }
        public bool permetre { get; set; }
        public decimal unit_cost { get; set; }
        public decimal unit_sell { get; set; }
        public bool exclude_no { get; set; }

    }
}