using Abp.Application.Services.Dto;

namespace KDScheduler.Audits.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}