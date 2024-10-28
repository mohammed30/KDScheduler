using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Site_Contacts.Dtos
{
    public class GetAllSite_ContactInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxsiteIDFilter { get; set; }
        public int? MinsiteIDFilter { get; set; }

        public string FullNameFilter { get; set; }

        public string positionFilter { get; set; }

        public string faxFilter { get; set; }

        public string notesFilter { get; set; }

        public string telephoneFilter { get; set; }

        public int? deletedFilter { get; set; }

        public string emailFilter { get; set; }

    }
}