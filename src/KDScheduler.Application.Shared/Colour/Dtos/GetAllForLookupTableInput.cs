using Abp.Application.Services.Dto;

namespace KDScheduler.Colour.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}