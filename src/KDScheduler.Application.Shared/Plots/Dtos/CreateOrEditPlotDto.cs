using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plots.Dtos
{
    public class CreateOrEditPlotDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        [StringLength(PlotConsts.Maxplot_refLength, MinimumLength = PlotConsts.Minplot_refLength)]
        public string plot_ref { get; set; }

        [Required]
        public int houseid { get; set; }

        [Required]
        public int plot_status { get; set; }

        [Required]
        public int customerid { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        [StringLength(PlotConsts.Maxhouse_nameLength, MinimumLength = PlotConsts.Minhouse_nameLength)]
        public string house_name { get; set; }

        [Required]
        public int tmp { get; set; }

    }
}