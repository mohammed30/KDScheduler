using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Maint_services.Dtos
{
    public class GetAllMaint_serviceInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string service_nameFilter { get; set; }

        public int? MaxpriorityFilter { get; set; }
        public int? MinpriorityFilter { get; set; }

        public int? includeFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? permetreFilter { get; set; }

        public decimal? Maxunit_costFilter { get; set; }
        public decimal? Minunit_costFilter { get; set; }

        public decimal? Maxunit_sellFilter { get; set; }
        public decimal? Minunit_sellFilter { get; set; }

        public int? exclude_noFilter { get; set; }

    }
}