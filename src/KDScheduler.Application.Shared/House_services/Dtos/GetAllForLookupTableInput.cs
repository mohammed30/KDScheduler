using Abp.Application.Services.Dto;

namespace KDScheduler.House_services.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}