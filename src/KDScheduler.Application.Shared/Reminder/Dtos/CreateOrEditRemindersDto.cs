using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Reminder.Dtos
{
    public class CreateOrEditRemindersDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int reference { get; set; }

        [Required]
        public DateTime date { get; set; }

        [Required]
        [StringLength(RemindersConsts.MaxdescriptionLength, MinimumLength = RemindersConsts.MindescriptionLength)]
        public string description { get; set; }

        [StringLength(RemindersConsts.MaxnotesLength, MinimumLength = RemindersConsts.MinnotesLength)]
        public string notes { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public bool ignore { get; set; }

        [Required]
        public bool remove { get; set; }

        public bool repeat { get; set; }

        [Required]
        [StringLength(RemindersConsts.MaxtypeLength, MinimumLength = RemindersConsts.MintypeLength)]
        public string type { get; set; }

    }
}