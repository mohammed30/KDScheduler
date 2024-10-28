using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Houses.Dtos
{
    public class GetAllHouseInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string house_nameFilter { get; set; }

        public int? MaxcustomeridFilter { get; set; }
        public int? MincustomeridFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public int? deletedFilter { get; set; }

    }
}