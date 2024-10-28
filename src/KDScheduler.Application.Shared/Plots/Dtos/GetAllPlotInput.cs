using Abp.Application.Services.Dto;
using System;

namespace KDScheduler.Plots.Dtos
{
    public class GetAllPlotInput : PagedAndSortedResultRequestDto
    {
        public string Filter { get; set; }

        public int? MaxidFilter { get; set; }
        public int? MinidFilter { get; set; }

        public int? MaxsiteidFilter { get; set; }
        public int? MinsiteidFilter { get; set; }

        public string plot_refFilter { get; set; }

        public int? MaxhouseidFilter { get; set; }
        public int? MinhouseidFilter { get; set; }

        public int? Maxplot_statusFilter { get; set; }
        public int? Minplot_statusFilter { get; set; }

        public int? MaxcustomeridFilter { get; set; }
        public int? MincustomeridFilter { get; set; }

        public int? deletedFilter { get; set; }

        public string house_nameFilter { get; set; }

        public int? MaxtmpFilter { get; set; }
        public int? MintmpFilter { get; set; }

    }
}