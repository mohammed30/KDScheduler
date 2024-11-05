using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Maint_sub_services.Dtos
{
    public class GetAllMaint_sub_serviceInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxIDFilter { get; set; }
        public int? MinIDFilter { get; set; }

        public string sub_service_NameFilter { get; set; }

        public string Service_NameFilter { get; set; }

        public int? deletedFilter { get; set; }

    }
}