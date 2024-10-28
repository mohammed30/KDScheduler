using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Site_note.Dtos
{
    public class Site_notesDto : EntityDto
    {
        public int id { get; set; }

        public int siteid { get; set; }

        public string notes { get; set; }

        public int staffid { get; set; }

        public DateTime date { get; set; }

        public bool deleted { get; set; }

        public int callref { get; set; }

        public bool important { get; set; }

    }
}