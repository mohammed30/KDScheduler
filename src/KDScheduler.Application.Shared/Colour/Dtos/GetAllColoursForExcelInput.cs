using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.Colour.Dtos
{
    public class GetAllColoursForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string colourFilter { get; set; }

        public int? MaxrgbFilter { get; set; }
        public int? MinrgbFilter { get; set; }

        public int? deletedFilter { get; set; }

        public int? specialFilter { get; set; }

        public string last_updateFilter { get; set; }

    }
}