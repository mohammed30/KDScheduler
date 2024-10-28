using Abp.Application.Services.Dto;

namespace KDScheduler.Calloffs.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}