using System;
using System.ComponentModel.DataAnnotations;
using Abp.Application.Services.Dto;

namespace KDScheduler.CallOffs.Dtos
{
    public class CreateOrEditCalloffDto : EntityDto<int?>
    {
        [Required]
        public int id { get; set; }

        [Required]
        [StringLength(
            CalloffConsts.Maxplot_descriptionLength,
            MinimumLength = CalloffConsts.Minplot_descriptionLength
        )]
        public string plot_description { get; set; }

        [Required]
        [StringLength(CalloffConsts.MaxstaffLength, MinimumLength = CalloffConsts.MinstaffLength)]
        public string staff { get; set; }

        [Required]
        public int staffid { get; set; }

        [Required]
        public DateTime datescheduled { get; set; }

        [Required]
        public DateTime datecomplete { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        [StringLength(
            CalloffConsts.Maxservice_descriptionLength,
            MinimumLength = CalloffConsts.Minservice_descriptionLength
        )]
        public string service_description { get; set; }

        [Required]
        public int slot { get; set; }

        [Required]
        public DateTime datescheduledend { get; set; }

        [Required]
        public int duration { get; set; }

        [Required]
        public int start_time { get; set; }

        [Required]
        [StringLength(
            CalloffConsts.MaxsitetextLength,
            MinimumLength = CalloffConsts.MinsitetextLength
        )]
        public string sitetext { get; set; }

        [Required]
        public int callref { get; set; }

        [Required]
        public int deleted { get; set; }

        [StringLength(CalloffConsts.MaxnotesLength, MinimumLength = CalloffConsts.MinnotesLength)]
        public string notes { get; set; }

        [Required]
        public int typeid { get; set; }

        [Required]
        public int index_staff_qty { get; set; }

        [Required]
        public int index_staff_number { get; set; }

        [Required]
        public int index_days_qty { get; set; }

        [Required]
        public int index_days_number { get; set; }

        [Required]
        public decimal notesprice { get; set; }

        [Required]
        public decimal totalprice { get; set; }

        [Required]
        public bool next_available { get; set; }

        [Required]
        public bool hide_site_notes { get; set; }

        [Required]
        public bool hide_spec_notes { get; set; }

        [Required]
        public bool reminder { get; set; }

        [StringLength(
            CalloffConsts.MaxReminder_NotesLength,
            MinimumLength = CalloffConsts.MinReminder_NotesLength
        )]
        public string Reminder_Notes { get; set; }

        [Required]
        public bool Reminder_Repeat { get; set; }

        [Required]
        public DateTime date_created { get; set; }

        [Required]
        [StringLength(
            CalloffConsts.Maxrequested_byLength,
            MinimumLength = CalloffConsts.Minrequested_byLength
        )]
        public string requested_by { get; set; }

        [Required]
        [StringLength(
            CalloffConsts.Maxcreated_byLength,
            MinimumLength = CalloffConsts.Mincreated_byLength
        )]
        public string created_by { get; set; }

        [Required]
        public int note_count { get; set; }

        [StringLength(
            CalloffConsts.MaxcoloursLength,
            MinimumLength = CalloffConsts.MincoloursLength
        )]
        public string colours { get; set; }

        [StringLength(
            CalloffConsts.Maxjob_notesLength,
            MinimumLength = CalloffConsts.Minjob_notesLength
        )]
        public string job_notes { get; set; }

        [Required]
        public bool AM { get; set; }

        [Required]
        public int ftc_staffid { get; set; }

        [Required]
        public int ftc_duration { get; set; }

        [Required]
        public int ftc_start_time { get; set; }

        [Required]
        public DateTime ftc_datescheduled { get; set; }

        [Required]
        public int ftc_status { get; set; }
    }
}
