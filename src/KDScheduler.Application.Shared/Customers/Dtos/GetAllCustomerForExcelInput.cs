using Abp.Application.Services.Dto;
using System;
using System.Collections.Generic;
using KDScheduler.DataExporting;

namespace KDScheduler.Customers.Dtos
{
    public class GetAllCustomerForExcelInput : IExcelColumnSelectionInput
    {
        public string Filter { get; set; }
        public List<string> SelectedColumns { get; set; }
        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public string companyFilter { get; set; }

        public string address_1Filter { get; set; }

        public string address_2Filter { get; set; }

        public string address_3Filter { get; set; }

        public string address_4Filter { get; set; }

        public string address_5Filter { get; set; }

        public string telephoneFilter { get; set; }

        public string mobileFilter { get; set; }

        public string contactFilter { get; set; }

        public string emailFilter { get; set; }

        public string notesFilter { get; set; }

        public int? MaxstatusFilter { get; set; }
        public int? MinstatusFilter { get; set; }

        public string faxFilter { get; set; }

        public int? deletedFilter { get; set; }

    }
}