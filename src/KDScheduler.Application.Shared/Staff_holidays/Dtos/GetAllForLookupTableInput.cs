using Abp.Application.Services.Dto;

namespace KDScheduler.Staff_holidays.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}