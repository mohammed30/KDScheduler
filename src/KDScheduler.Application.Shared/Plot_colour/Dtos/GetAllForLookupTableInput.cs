using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_colour.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}