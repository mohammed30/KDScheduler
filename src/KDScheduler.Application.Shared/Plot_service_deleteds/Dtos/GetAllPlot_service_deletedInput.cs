using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Plot_service_deleteds.Dtos
{
    public class GetAllPlot_service_deletedInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxserviceIDFilter { get; set; }
        public int? MinserviceIDFilter { get; set; }

        public decimal? MaxpriceFilter { get; set; }
        public decimal? MinpriceFilter { get; set; }

        public int? MaxhouseIDFilter { get; set; }
        public int? MinhouseIDFilter { get; set; }

        public string service_nameFilter { get; set; }

        public int? MaxpriorityFilter { get; set; }
        public int? MinpriorityFilter { get; set; }

        public int? MaxplotidFilter { get; set; }
        public int? MinplotidFilter { get; set; }

        public int? MaxjobidFilter { get; set; }
        public int? MinjobidFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? MaxassignedidFilter { get; set; }
        public int? MinassignedidFilter { get; set; }

        public DateTime? MaxscheduledFilter { get; set; }
        public DateTime? MinscheduledFilter { get; set; }

        public DateTime? MaxcompletedFilter { get; set; }
        public DateTime? MincompletedFilter { get; set; }

        public decimal? MaxsellFilter { get; set; }
        public decimal? MinsellFilter { get; set; }

        public decimal? MaxtimeFilter { get; set; }
        public decimal? MintimeFilter { get; set; }

        public int? Maxcalloffid_removeFilter { get; set; }
        public int? Mincalloffid_removeFilter { get; set; }

        public string assignedFilter { get; set; }

        public int? MaxcallrefFilter { get; set; }
        public int? MincallrefFilter { get; set; }

        public string inisitalsFilter { get; set; }

        public int? permetreFilter { get; set; }

        public int? MaxqtyFilter { get; set; }
        public int? MinqtyFilter { get; set; }

        public decimal? Maxunit_costFilter { get; set; }
        public decimal? Minunit_costFilter { get; set; }

        public int? Maxqty_completeFilter { get; set; }
        public int? Minqty_completeFilter { get; set; }

        public int? duplicatedFilter { get; set; }

        public int? MaxorigidFilter { get; set; }
        public int? MinorigidFilter { get; set; }

    }
}