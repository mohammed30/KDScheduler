using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Plot_colour.Dtos
{
    public class GetAllPlot_coloursInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxIDFilter { get; set; }
        public int? MinIDFilter { get; set; }

        public string Service_nameFilter { get; set; }

        public string Sub_Service_NameFilter { get; set; }

        public int? MaxColour_IDFilter { get; set; }
        public int? MinColour_IDFilter { get; set; }

        public int? MaxplotidFilter { get; set; }
        public int? MinplotidFilter { get; set; }

    }
}