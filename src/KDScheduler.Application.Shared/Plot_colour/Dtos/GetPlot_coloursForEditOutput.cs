using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plot_colour.Dtos
{
    public class GetPlot_coloursForEditOutput
    {
        public CreateOrEditPlot_coloursDto Plot_colours { get; set; }

    }
}