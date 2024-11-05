using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Site_note.Dtos
{
    public class GetAllSite_notesInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public string notesFilter { get; set; }

        public int? MaxstaffidFilter { get; set; }
        public int? MinstaffidFilter { get; set; }

        public DateTime? MaxdateFilter { get; set; }
        public DateTime? MindateFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? MaxcallrefFilter { get; set; }
        public int? MincallrefFilter { get; set; }

        public int? importantFilter { get; set; }

    }
}