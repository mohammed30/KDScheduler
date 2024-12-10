using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.Sites.Dtos
{

    public class GetAllSiteForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxcustomeridFilter { get; set; }
        public int? MincustomeridFilter { get; set; }

        public string companyFilter { get; set; }

        public string site_nameFilter { get; set; }

        public string site_address_1Filter { get; set; }

        public string site_address_2Filter { get; set; }

        public string site_address_3Filter { get; set; }

        public string site_address_4Filter { get; set; }

        public string site_address_5Filter { get; set; }

        public int? Maxsite_statusFilter { get; set; }
        public int? Minsite_statusFilter { get; set; }

        public string purchase_orderFilter { get; set; }

        public string payment_termsFilter { get; set; }

        public string notes_siteFilter { get; set; }

        public string notes_internalFilter { get; set; }

        public int? Maxcalloff_noticeFilter { get; set; }
        public int? Mincalloff_noticeFilter { get; set; }

        public int? deletedFilter { get; set; }

        public DateTime? Maxdate_startFilter { get; set; }
        public DateTime? Mindate_startFilter { get; set; }

        public DateTime? Maxdate_completeFilter { get; set; }
        public DateTime? Mindate_completeFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public int? MaxcompleteFilter { get; set; }
        public int? MincompleteFilter { get; set; }

        public string createdbyFilter { get; set; }

        public DateTime? MaxcreateddateFilter { get; set; }
        public DateTime? MincreateddateFilter { get; set; }

        public int? disable_noFilter { get; set; }

        public int? Maxvalidation1Filter { get; set; }
        public int? Minvalidation1Filter { get; set; }

        public int? Maxvalidation2Filter { get; set; }
        public int? Minvalidation2Filter { get; set; }

        public int? Maxvalidation3Filter { get; set; }
        public int? Minvalidation3Filter { get; set; }

        public int? Maxvalidation4Filter { get; set; }
        public int? Minvalidation4Filter { get; set; }

        public string notes_preplasterFilter { get; set; }

        public string notes_ext_framesFilter { get; set; }

        public string notes_int_framesFilter { get; set; }

        public string notes_SanitaryFilter { get; set; }

        public string notes_part_skitingFilter { get; set; }

        public int? MaxqslimitFilter { get; set; }
        public int? MinqslimitFilter { get; set; }

        public int? Complete_OverideFilter { get; set; }

    }
}