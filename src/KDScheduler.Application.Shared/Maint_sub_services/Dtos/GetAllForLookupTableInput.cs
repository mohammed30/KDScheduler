using Abp.Application.Services.Dto;

namespace KDScheduler.Maint_sub_services.Dtos
{
    public class GetAllForLookupTableInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }
    }
}