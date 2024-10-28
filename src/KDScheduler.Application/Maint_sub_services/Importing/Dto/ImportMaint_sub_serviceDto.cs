using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Maint_sub_services.Dtos;

namespace KDScheduler.Maint_sub_services.Importing.Dto
{
    [AutoMapTo(typeof(Maint_sub_service))]
    public class ImportMaint_sub_serviceDto : ImportFromExcelDto
    {
        public int ID { get; set; }
        public string sub_service_Name { get; set; }
        public string Service_Name { get; set; }
        public bool deleted { get; set; }

    }
}