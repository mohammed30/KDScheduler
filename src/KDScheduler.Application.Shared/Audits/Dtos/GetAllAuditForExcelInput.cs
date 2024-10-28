using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.Audits.Dtos
{
    public class GetAllAuditForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public int? MaxplotidFilter { get; set; }
        public int? MinplotidFilter { get; set; }

        public int? MaxcallrefFilter { get; set; }
        public int? MincallrefFilter { get; set; }

        public int? MaxcalloffidFilter { get; set; }
        public int? MincalloffidFilter { get; set; }

        public int? MaxstaffidFilter { get; set; }
        public int? MinstaffidFilter { get; set; }

        public string fullnameFilter { get; set; }

        public string descriptionFilter { get; set; }

        public DateTime? MaxdateFilter { get; set; }
        public DateTime? MindateFilter { get; set; }

        public int? MaxcustomeridFilter { get; set; }
        public int? MincustomeridFilter { get; set; }

        public int? MaxtypeFilter { get; set; }
        public int? MintypeFilter { get; set; }

        public string fulldescriptionFilter { get; set; }

    }
}