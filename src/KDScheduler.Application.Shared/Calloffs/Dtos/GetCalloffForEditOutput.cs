using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Calloffs.Dtos
{
    public class GetCalloffForEditOutput
    {
        public CreateOrEditCalloffDto Calloff { get; set; }

    }
}