using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plot_service_deleteds.Dtos
{
    public class GetPlot_service_deletedForEditOutput
    {
        public CreateOrEditPlot_service_deletedDto Plot_service_deleted { get; set; }

    }
}