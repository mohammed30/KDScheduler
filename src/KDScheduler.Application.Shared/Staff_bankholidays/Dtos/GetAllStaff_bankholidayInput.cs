using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Staff_bankholidays.Dtos
{
    public class GetAllStaff_bankholidayInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public DateTime? MaxfromdateFilter { get; set; }
        public DateTime? MinfromdateFilter { get; set; }

        public DateTime? MaxtodateFilter { get; set; }
        public DateTime? MintodateFilter { get; set; }

        public string descriptionFilter { get; set; }

        public int? deletedFilter { get; set; }

    }
}