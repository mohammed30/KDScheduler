using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.House_services.Dtos
{
    public class GetHouse_serviceForEditOutput
    {
        public CreateOrEditHouse_serviceDto House_service { get; set; }

    }
}