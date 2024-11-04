using System;

namespace KDScheduler.Calloffs.Dtos
{
    public class VCalloffDto
    {
        public int Id { get; set; }
        public string PlotDescription { get; set; }
        public string Staff { get; set; }
        public int StaffId { get; set; }
        public DateTime DateScheduled { get; set; }
        public DateTime DateComplete { get; set; }
        public int Status { get; set; }
        public int SiteId { get; set; }
        public string ServiceDescription { get; set; }
        public int Slot { get; set; }
        public string Company { get; set; }
        public string SiteName { get; set; }
        public int Duration { get; set; }
        public string SiteText { get; set; }
        public int CallRef { get; set; }
        public int Deleted { get; set; }
        public int TypeId { get; set; }
        public int IndexStaffQty { get; set; }
        public int IndexStaffNumber { get; set; }
        public string SiteAddress1 { get; set; }
        public string SiteAddress2 { get; set; }
        public string SiteAddress3 { get; set; }
        public string SiteAddress4 { get; set; }
        public string SiteAddress5 { get; set; }
        public string NotesSite { get; set; }
        public string NotesInternal { get; set; }
        public string Notes { get; set; }
        public decimal NotesPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public int StartTime { get; set; }
        public bool NextAvailable { get; set; }
        public bool HideSiteNotes { get; set; }
        public bool HideSpecNotes { get; set; }
        public bool DisableNo { get; set; }
        public string RequestedBy { get; set; }
        public string CreatedBy { get; set; }
        public string JobNotes { get; set; }
        public string NotesPartSkiting { get; set; }
        public string NotesSanitary { get; set; }
        public string NotesIntFrames { get; set; }
        public string NotesExtFrames { get; set; }
        public string NotesPreplaster { get; set; }
        public int CustomerId { get; set; }
        public bool AM { get; set; }
        public string CallDesc { get; set; }
        public DateTime EndDate { get; set; }
    }
}
