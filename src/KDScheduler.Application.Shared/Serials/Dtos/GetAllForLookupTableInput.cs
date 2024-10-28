using Abp.Application.Services.Dto;

namespace KDScheduler.Serials.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}