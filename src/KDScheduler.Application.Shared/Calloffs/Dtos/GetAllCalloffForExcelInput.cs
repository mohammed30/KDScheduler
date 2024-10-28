using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.Calloffs.Dtos
{
    public class GetAllCalloffForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string plot_descriptionFilter { get; set; }

        public string staffFilter { get; set; }

        public int? MaxstaffidFilter { get; set; }
        public int? MinstaffidFilter { get; set; }

        public DateTime? MaxdatescheduledFilter { get; set; }
        public DateTime? MindatescheduledFilter { get; set; }

        public DateTime? MaxdatecompleteFilter { get; set; }
        public DateTime? MindatecompleteFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public string service_descriptionFilter { get; set; }

        public int? MaxslotFilter { get; set; }
        public int? MinslotFilter { get; set; }

        public DateTime? MaxdatescheduledendFilter { get; set; }
        public DateTime? MindatescheduledendFilter { get; set; }

        public int? MaxdurationFilter { get; set; }
        public int? MindurationFilter { get; set; }

        public int? Maxstart_timeFilter { get; set; }
        public int? Minstart_timeFilter { get; set; }

        public string sitetextFilter { get; set; }

        public int? MaxcallrefFilter { get; set; }
        public int? MincallrefFilter { get; set; }

        public int? MaxdeletedFilter { get; set; }
        public int? MindeletedFilter { get; set; }

        public string notesFilter { get; set; }

        public int? MaxtypeidFilter { get; set; }
        public int? MintypeidFilter { get; set; }

        public int? Maxindex_staff_qtyFilter { get; set; }
        public int? Minindex_staff_qtyFilter { get; set; }

        public int? Maxindex_staff_numberFilter { get; set; }
        public int? Minindex_staff_numberFilter { get; set; }

        public int? Maxindex_days_qtyFilter { get; set; }
        public int? Minindex_days_qtyFilter { get; set; }

        public int? Maxindex_days_numberFilter { get; set; }
        public int? Minindex_days_numberFilter { get; set; }

        public decimal? MaxnotespriceFilter { get; set; }
        public decimal? MinnotespriceFilter { get; set; }

        public decimal? MaxtotalpriceFilter { get; set; }
        public decimal? MintotalpriceFilter { get; set; }

        public int? next_availableFilter { get; set; }

        public int? hide_site_notesFilter { get; set; }

        public int? hide_spec_notesFilter { get; set; }

        public int? reminderFilter { get; set; }

        public string Reminder_NotesFilter { get; set; }

        public int? Reminder_RepeatFilter { get; set; }

        public DateTime? Maxdate_createdFilter { get; set; }
        public DateTime? Mindate_createdFilter { get; set; }

        public string requested_byFilter { get; set; }

        public string created_byFilter { get; set; }

        public int? Maxnote_countFilter { get; set; }
        public int? Minnote_countFilter { get; set; }

        public string coloursFilter { get; set; }

        public string job_notesFilter { get; set; }

        public int? AMFilter { get; set; }

        public int? Maxftc_staffidFilter { get; set; }
        public int? Minftc_staffidFilter { get; set; }

        public int? Maxftc_durationFilter { get; set; }
        public int? Minftc_durationFilter { get; set; }

        public int? Maxftc_start_timeFilter { get; set; }
        public int? Minftc_start_timeFilter { get; set; }

        public DateTime? Maxftc_datescheduledFilter { get; set; }
        public DateTime? Minftc_datescheduledFilter { get; set; }

        public int? Maxftc_statusFilter { get; set; }
        public int? Minftc_statusFilter { get; set; }

    }
}