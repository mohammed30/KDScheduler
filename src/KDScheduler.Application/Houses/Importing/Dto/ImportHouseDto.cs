using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Houses.Dtos;

namespace KDScheduler.Houses.Importing.Dto
{
    [AutoMapTo(typeof(House))]
    public class ImportHouseDto : ImportFromExcelDto
    {
        public int id { get; set; }
        public string house_name { get; set; }
        public int customerid { get; set; }
        public int siteid { get; set; }
        public bool deleted { get; set; }

    }
}