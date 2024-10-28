using Abp.Application.Services.Dto;

namespace KDScheduler.Jobs.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}