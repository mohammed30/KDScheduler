using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Reminder.Dtos
{
    public class GetAllRemindersInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxreferenceFilter { get; set; }
        public int? MinreferenceFilter { get; set; }

        public DateTime? MaxdateFilter { get; set; }
        public DateTime? MindateFilter { get; set; }

        public string descriptionFilter { get; set; }

        public string notesFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? ignoreFilter { get; set; }

        public int? removeFilter { get; set; }

        public int? repeatFilter { get; set; }

        public string typeFilter { get; set; }

    }
}