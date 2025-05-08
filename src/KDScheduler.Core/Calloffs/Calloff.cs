using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;
using KDScheduler.CallOffSnags;

namespace KDScheduler.CallOffs;

[Table("calloff")]
public class CallOff : Entity, IMustHaveTenant
{
    [Required]
    [StringLength(
        CalloffConsts.Maxplot_descriptionLength,
        MinimumLength = CalloffConsts.Minplot_descriptionLength
    )]
    public virtual string plot_description { get; set; }

    [StringLength(CalloffConsts.MaxstaffLength, MinimumLength = CalloffConsts.MinstaffLength)]
    public virtual string staff { get; set; }

    public virtual int staffid { get; set; }

    [Required]
    public virtual DateTime datescheduled { get; set; }

    public virtual DateTime datecomplete { get; set; }

    [Required]
    public virtual int status { get; set; }

    public virtual int siteid { get; set; }

    [StringLength(
        CalloffConsts.Maxservice_descriptionLength,
        MinimumLength = CalloffConsts.Minservice_descriptionLength
    )]
    public virtual string service_description { get; set; }

    public virtual int slot { get; set; }

    public virtual DateTime datescheduledend { get; set; }

    [Required]
    public virtual int duration { get; set; }

    [Required]
    public virtual int start_time { get; set; }

    [StringLength(CalloffConsts.MaxsitetextLength, MinimumLength = CalloffConsts.MinsitetextLength)]
    public virtual string sitetext { get; set; }

    [Required]
    public virtual int callref { get; set; }

    public virtual int deleted { get; set; }

    [StringLength(CalloffConsts.MaxnotesLength, MinimumLength = CalloffConsts.MinnotesLength)]
    public virtual string notes { get; set; }
    public virtual string tabletnotes { get; set; }

    [Required]
    public virtual int typeid { get; set; }

    public virtual int index_staff_qty { get; set; }

    public virtual int index_staff_number { get; set; }

    public virtual int index_days_qty { get; set; }

    public virtual int index_days_number { get; set; }

    public virtual decimal notesprice { get; set; }

    public virtual decimal totalprice { get; set; }

    public virtual bool next_available { get; set; }

    public virtual bool hide_site_notes { get; set; }

    public virtual bool hide_spec_notes { get; set; }

    public virtual bool reminder { get; set; }

    [StringLength(
        CalloffConsts.MaxReminder_NotesLength,
        MinimumLength = CalloffConsts.MinReminder_NotesLength
    )]
    public virtual string Reminder_Notes { get; set; }

    public virtual bool Reminder_Repeat { get; set; }

    public virtual DateTime date_created { get; set; }

    [StringLength(
        CalloffConsts.Maxrequested_byLength,
        MinimumLength = CalloffConsts.Minrequested_byLength
    )]
    public virtual string requested_by { get; set; }

    [StringLength(
        CalloffConsts.Maxcreated_byLength,
        MinimumLength = CalloffConsts.Mincreated_byLength
    )]
    public virtual string created_by { get; set; }

    public virtual int note_count { get; set; }

    [StringLength(CalloffConsts.MaxcoloursLength, MinimumLength = CalloffConsts.MincoloursLength)]
    public virtual string colours { get; set; }

    [StringLength(
        CalloffConsts.Maxjob_notesLength,
        MinimumLength = CalloffConsts.Minjob_notesLength
    )]
    public virtual string job_notes { get; set; }

    public virtual bool AM { get; set; }

    public virtual int ftc_staffid { get; set; }

    public virtual int ftc_duration { get; set; }

    public virtual int ftc_start_time { get; set; }

    public virtual DateTime ftc_datescheduled { get; set; }

    public virtual int ftc_status { get; set; }
    public int TenantId { get; set; }

    public virtual ICollection<CallOffPlot> CallOffPlots { get; set; } = [];
}
