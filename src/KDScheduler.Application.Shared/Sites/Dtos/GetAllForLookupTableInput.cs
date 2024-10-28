using Abp.Application.Services.Dto;

namespace KDScheduler.Sites.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}