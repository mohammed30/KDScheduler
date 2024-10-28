using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plots.Dtos
{
    public class GetPlotForEditOutput
    {
        public CreateOrEditPlotDto Plot { get; set; }

    }
}