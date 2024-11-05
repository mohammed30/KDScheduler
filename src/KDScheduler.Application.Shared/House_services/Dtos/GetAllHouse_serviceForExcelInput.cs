using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.House_services.Dtos
{
    public class GetAllHouse_serviceForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxserviceIDFilter { get; set; }
        public int? MinserviceIDFilter { get; set; }

        public decimal? MaxpriceFilter { get; set; }
        public decimal? MinpriceFilter { get; set; }

        public int? MaxhouseIDFilter { get; set; }
        public int? MinhouseIDFilter { get; set; }

        public string service_nameFilter { get; set; }

        public int? MaxpriorityFilter { get; set; }
        public int? MinpriorityFilter { get; set; }

        public decimal? MaxsellFilter { get; set; }
        public decimal? MinsellFilter { get; set; }

        public int? deletedFilter { get; set; }

        public decimal? MaxtimeFilter { get; set; }
        public decimal? MintimeFilter { get; set; }

        public int? permetreFilter { get; set; }

        public int? MaxqtyFilter { get; set; }
        public int? MinqtyFilter { get; set; }

        public decimal? Maxunit_costFilter { get; set; }
        public decimal? Minunit_costFilter { get; set; }

        public decimal? Maxunit_sellFilter { get; set; }
        public decimal? Minunit_sellFilter { get; set; }

    }
}