using System;
using Abp.AutoMapper;
using KDScheduler.DataImporting.Excel;
using KDScheduler.Serials.Dtos;

namespace KDScheduler.Serials.Importing.Dto
{
    [AutoMapTo(typeof(Serial))]
    public class ImportSerialDto : ImportFromExcelDto
    {
        public string keyname { get; set; }
        public int value { get; set; }

    }
}