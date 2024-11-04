using System;
using System.ComponentModel.DataAnnotations;
using Abp.Application.Services.Dto;

namespace KDScheduler.CallOffs.Dtos
{
    public class GetCalloffForEditOutput
    {
        public CreateOrEditCalloffDto Calloff { get; set; }
    }
}
