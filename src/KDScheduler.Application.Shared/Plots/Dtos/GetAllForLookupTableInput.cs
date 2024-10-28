using Abp.Application.Services.Dto;

namespace KDScheduler.Plots.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}