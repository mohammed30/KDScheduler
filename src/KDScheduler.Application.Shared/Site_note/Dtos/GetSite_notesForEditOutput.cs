using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Site_note.Dtos
{
    public class GetSite_notesForEditOutput
    {
        public CreateOrEditSite_notesDto Site_notes { get; set; }

    }
}