using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plot_services.Dtos
{
    public class GetPlot_serviceForEditOutput
    {
        public CreateOrEditPlot_serviceDto Plot_service { get; set; }

    }
}