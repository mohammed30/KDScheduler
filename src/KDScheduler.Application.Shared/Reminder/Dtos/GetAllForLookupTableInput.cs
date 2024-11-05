using Abp.Application.Services.Dto;

namespace KDScheduler.Reminder.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}