using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Jobs.Dtos
{
    public class GetJobForEditOutput
    {
        public CreateOrEditJobDto Job { get; set; }

    }
}