using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_service_deleteds.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}