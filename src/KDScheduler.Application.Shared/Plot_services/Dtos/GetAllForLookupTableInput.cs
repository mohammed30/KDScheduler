using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_services.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}