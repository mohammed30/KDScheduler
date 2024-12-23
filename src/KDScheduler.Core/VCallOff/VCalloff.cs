using System;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.VCallOff;

public class VCalloff : Entity
{
    [Column("plot_description")]
    public string PlotDescription { get; set; }

    [Column("staff")]
    public string Staff { get; set; }

    [Column("staffid")]
    public int StaffId { get; set; }

    [Column("datescheduled")]
    public DateTime DateScheduled { get; set; }

    [Column("datecomplete")]
    public DateTime DateComplete { get; set; }

    [Column("status")]
    public int Status { get; set; }

    [Column("siteid")]
    public int SiteId { get; set; }

    [Column("service_description")]
    public string ServiceDescription { get; set; }

    [Column("slot")]
    public int Slot { get; set; }

    [Column("company")]
    public string Company { get; set; }

    [Column("site_name")]
    public string SiteName { get; set; }

    [Column("duration")]
    public int Duration { get; set; }

    [Column("sitetext")]
    public string SiteText { get; set; }

    [Column("callref")]
    public int CallRef { get; set; }

    [Column("deleted")]
    public int Deleted { get; set; }

    [Column("typeid")]
    public int TypeId { get; set; }

    [Column("index_staff_qty")]
    public int IndexStaffQty { get; set; }

    [Column("index_staff_number")]
    public int IndexStaffNumber { get; set; }

    [Column("site_address_1")]
    public string SiteAddress1 { get; set; }

    [Column("site_address_2")]
    public string SiteAddress2 { get; set; }

    [Column("site_address_3")]
    public string SiteAddress3 { get; set; }

    [Column("site_address_4")]
    public string SiteAddress4 { get; set; }

    [Column("site_address_5")]
    public string SiteAddress5 { get; set; }

    [Column("notes_site")]
    public string NotesSite { get; set; }

    [Column("notes_internal")]
    public string NotesInternal { get; set; }

    [Column("notes")]
    public string Notes { get; set; }

    [Column("notesprice")]
    public decimal NotesPrice { get; set; }

    [Column("totalprice")]
    public decimal TotalPrice { get; set; }

    [Column("start_time")]
    public int StartTime { get; set; }

    [Column("next_available")]
    public bool? NextAvailable { get; set; }

    [Column("hide_site_notes")]
    public bool? HideSiteNotes { get; set; }

    [Column("hide_spec_notes")]
    public bool? HideSpecNotes { get; set; }

    [Column("disable_no")]
    public bool? DisableNo { get; set; }

    [Column("requested_by")]
    public string RequestedBy { get; set; }

    [Column("created_by")]
    public string CreatedBy { get; set; }

    [Column("job_notes")]
    public string JobNotes { get; set; }

    [Column("notes_part_skiting")]
    public string NotesPartSkirting { get; set; }

    [Column("notes_Sanitary")]
    public string NotesSanitary { get; set; }

    [Column("notes_int_frames")]
    public string NotesIntFrames { get; set; }

    [Column("notes_ext_frames")]
    public string NotesExtFrames { get; set; }

    [Column("notes_preplaster")]
    public string NotesPrePlaster { get; set; }

    [Column("customerid")]
    public int? CustomerId { get; set; }

    [Column("AM")]
    public bool? AM { get; set; }
}
