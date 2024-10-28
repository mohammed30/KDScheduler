using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Calloffs
{
    [Table("calloff")]
    public class Calloff : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        [StringLength(CalloffConsts.Maxplot_descriptionLength, MinimumLength = CalloffConsts.Minplot_descriptionLength)]
        public virtual string plot_description { get; set; }

        [Required]
        [StringLength(CalloffConsts.MaxstaffLength, MinimumLength = CalloffConsts.MinstaffLength)]
        public virtual string staff { get; set; }

        [Required]
        public virtual int staffid { get; set; }

        [Required]
        public virtual DateTime datescheduled { get; set; }

        [Required]
        public virtual DateTime datecomplete { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        [StringLength(CalloffConsts.Maxservice_descriptionLength, MinimumLength = CalloffConsts.Minservice_descriptionLength)]
        public virtual string service_description { get; set; }

        [Required]
        public virtual int slot { get; set; }

        [Required]
        public virtual DateTime datescheduledend { get; set; }

        [Required]
        public virtual int duration { get; set; }

        [Required]
        public virtual int start_time { get; set; }

        [Required]
        [StringLength(CalloffConsts.MaxsitetextLength, MinimumLength = CalloffConsts.MinsitetextLength)]
        public virtual string sitetext { get; set; }

        [Required]
        public virtual int callref { get; set; }

        [Required]
        public virtual int deleted { get; set; }

        [StringLength(CalloffConsts.MaxnotesLength, MinimumLength = CalloffConsts.MinnotesLength)]
        public virtual string notes { get; set; }

        [Required]
        public virtual int typeid { get; set; }

        [Required]
        public virtual int index_staff_qty { get; set; }

        [Required]
        public virtual int index_staff_number { get; set; }

        [Required]
        public virtual int index_days_qty { get; set; }

        [Required]
        public virtual int index_days_number { get; set; }

        [Required]
        public virtual decimal notesprice { get; set; }

        [Required]
        public virtual decimal totalprice { get; set; }

        [Required]
        public virtual bool next_available { get; set; }

        [Required]
        public virtual bool hide_site_notes { get; set; }

        [Required]
        public virtual bool hide_spec_notes { get; set; }

        [Required]
        public virtual bool reminder { get; set; }

        [StringLength(CalloffConsts.MaxReminder_NotesLength, MinimumLength = CalloffConsts.MinReminder_NotesLength)]
        public virtual string Reminder_Notes { get; set; }

        [Required]
        public virtual bool Reminder_Repeat { get; set; }

        [Required]
        public virtual DateTime date_created { get; set; }

        [Required]
        [StringLength(CalloffConsts.Maxrequested_byLength, MinimumLength = CalloffConsts.Minrequested_byLength)]
        public virtual string requested_by { get; set; }

        [Required]
        [StringLength(CalloffConsts.Maxcreated_byLength, MinimumLength = CalloffConsts.Mincreated_byLength)]
        public virtual string created_by { get; set; }

        [Required]
        public virtual int note_count { get; set; }

        [StringLength(CalloffConsts.MaxcoloursLength, MinimumLength = CalloffConsts.MincoloursLength)]
        public virtual string colours { get; set; }

        [StringLength(CalloffConsts.Maxjob_notesLength, MinimumLength = CalloffConsts.Minjob_notesLength)]
        public virtual string job_notes { get; set; }

        [Required]
        public virtual bool AM { get; set; }

        [Required]
        public virtual int ftc_staffid { get; set; }

        [Required]
        public virtual int ftc_duration { get; set; }

        [Required]
        public virtual int ftc_start_time { get; set; }

        [Required]
        public virtual DateTime ftc_datescheduled { get; set; }

        [Required]
        public virtual int ftc_status { get; set; }

    }
}