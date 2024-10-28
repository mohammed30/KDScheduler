using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Serials.Dtos
{
    public class GetAllSerialInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public string keynameFilter { get; set; }

        public int? MaxvalueFilter { get; set; }
        public int? MinvalueFilter { get; set; }

    }
}