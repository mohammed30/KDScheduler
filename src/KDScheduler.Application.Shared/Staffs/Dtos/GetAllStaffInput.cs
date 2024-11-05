using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Staffs.Dtos
{
    public class GetAllStaffInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string firstnameFilter { get; set; }

        public string lastnameFilter { get; set; }

        public string fullnameFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public string mobileFilter { get; set; }

        public string emailFilter { get; set; }

        public string payrole_refFilter { get; set; }

        public string positionFilter { get; set; }

        public string usernameFilter { get; set; }

        public string passwordFilter { get; set; }

        public string titleFilter { get; set; }

        public int? MaxapplicatorFilter { get; set; }
        public int? MinapplicatorFilter { get; set; }

        public int? MaxadminFilter { get; set; }
        public int? MinadminFilter { get; set; }

        public int? MaxholidaysFilter { get; set; }
        public int? MinholidaysFilter { get; set; }

        public decimal? Maxholidays_bookedFilter { get; set; }
        public decimal? Minholidays_bookedFilter { get; set; }

        public decimal? Maxholidays_illFilter { get; set; }
        public decimal? Minholidays_illFilter { get; set; }

        public string initialsFilter { get; set; }

        public DateTime? MaxstartedFilter { get; set; }
        public DateTime? MinstartedFilter { get; set; }

        public DateTime? MaxendedFilter { get; set; }
        public DateTime? MinendedFilter { get; set; }

        public decimal? MaxwageFilter { get; set; }
        public decimal? MinwageFilter { get; set; }

        public int? MaxwagetypeFilter { get; set; }
        public int? MinwagetypeFilter { get; set; }

        public int? deletedFilter { get; set; }

    }
}