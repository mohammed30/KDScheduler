using Abp.Application.Services.Dto;

namespace KDScheduler.Staff_bankholidays.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}