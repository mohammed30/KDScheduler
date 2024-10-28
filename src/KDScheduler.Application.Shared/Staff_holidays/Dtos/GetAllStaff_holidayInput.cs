using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Staff_holidays.Dtos
{
    public class GetAllStaff_holidayInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxstaffidFilter { get; set; }
        public int? MinstaffidFilter { get; set; }

        public DateTime? MaxfromdateFilter { get; set; }
        public DateTime? MinfromdateFilter { get; set; }

        public DateTime? MaxtodateFilter { get; set; }
        public DateTime? MintodateFilter { get; set; }

        public int? MaxbankholidayidFilter { get; set; }
        public int? MinbankholidayidFilter { get; set; }

        public int? MaxtypeFilter { get; set; }
        public int? MintypeFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? MaxperiodFilter { get; set; }
        public int? MinperiodFilter { get; set; }

    }
}