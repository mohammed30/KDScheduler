using Abp.Application.Services.Dto;

namespace KDScheduler.Staffs.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}