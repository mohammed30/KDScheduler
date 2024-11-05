using Abp.Application.Services.Dto;

namespace KDScheduler.Site_note.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}