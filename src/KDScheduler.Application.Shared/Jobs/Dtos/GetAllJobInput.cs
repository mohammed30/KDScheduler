using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Jobs.Dtos
{
    public class GetAllJobInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public DateTime? Maxdate_dueFilter { get; set; }
        public DateTime? Mindate_dueFilter { get; set; }

        public DateTime? Maxdate_enteredFilter { get; set; }
        public DateTime? Mindate_enteredFilter { get; set; }

        public DateTime? Maxdate_completeFilter { get; set; }
        public DateTime? Mindate_completeFilter { get; set; }

        public int? Maxbooked_byFilter { get; set; }
        public int? Minbooked_byFilter { get; set; }

        public int? Maxstaff_nominatedFilter { get; set; }
        public int? Minstaff_nominatedFilter { get; set; }

        public int? Maxstaff_completedFilter { get; set; }
        public int? Minstaff_completedFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public string refFilter { get; set; }

        public string notesFilter { get; set; }

    }
}