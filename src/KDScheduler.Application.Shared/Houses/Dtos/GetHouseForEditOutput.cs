using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Houses.Dtos
{
    public class GetHouseForEditOutput
    {
        public CreateOrEditHouseDto House { get; set; }

    }
}