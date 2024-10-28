using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Site_note.Dtos
{
    public class CreateOrEditSite_notesDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        [StringLength(Site_notesConsts.MaxnotesLength, MinimumLength = Site_notesConsts.MinnotesLength)]
        public string notes { get; set; }

        [Required]
        public int staffid { get; set; }

        [Required]
        public DateTime date { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public int callref { get; set; }

        [Required]
        public bool important { get; set; }

    }
}