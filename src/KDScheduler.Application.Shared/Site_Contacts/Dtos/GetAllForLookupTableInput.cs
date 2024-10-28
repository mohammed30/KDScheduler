using Abp.Application.Services.Dto;

namespace KDScheduler.Site_Contacts.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}