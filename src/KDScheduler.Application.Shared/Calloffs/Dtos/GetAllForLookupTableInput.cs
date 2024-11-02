using Abp.Application.Services.Dto;

namespace KDScheduler.CallOffs.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}
