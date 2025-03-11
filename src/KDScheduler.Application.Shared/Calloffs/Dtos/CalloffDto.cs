using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Calloffs.Dtos
{
    public class CalloffDto : EntityDto
    {
        public string plot_description { get; set; }

        public string staff { get; set; }

        public int staffid { get; set; }

        public DateTime datescheduled { get; set; }

        public DateTime datecomplete { get; set; }

        public int status { get; set; }

        public int siteid { get; set; }

        public string service_description { get; set; }

        public int slot { get; set; }

        public DateTime datescheduledend { get; set; }
        public string formatteddatescheduled { get; set; }

        public int duration { get; set; }

        public int start_time { get; set; }

        public string sitetext { get; set; }

        public int callref { get; set; }

        public int deleted { get; set; }

        public string notes { get; set; }

        public int typeid { get; set; }

        public int index_staff_qty { get; set; }

        public int index_staff_number { get; set; }

        public int index_days_qty { get; set; }

        public int index_days_number { get; set; }

        public decimal notesprice { get; set; }

        public decimal totalprice { get; set; }

        public bool next_available { get; set; }

        public bool hide_site_notes { get; set; }

        public bool hide_spec_notes { get; set; }

        public bool reminder { get; set; }

        public string Reminder_Notes { get; set; }

        public bool Reminder_Repeat { get; set; }

        public DateTime date_created { get; set; }

        public string requested_by { get; set; }

        public string created_by { get; set; }

        public int note_count { get; set; }

        public string colours { get; set; }

        public string job_notes { get; set; }

        public bool AM { get; set; }

        public int ftc_staffid { get; set; }

        public int ftc_duration { get; set; }

        public int ftc_start_time { get; set; }

        public DateTime ftc_datescheduled { get; set; }

        public int ftc_status { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public string Text { get; set; }
        public string siteName { get; set; }

        public bool IsGhost { get; set; }
        public string Address { get; set; }
        public string PostalCode { get; set; }
    }
}
