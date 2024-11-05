using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Maint_services.Dtos
{
    public class GetMaint_serviceForEditOutput
    {
        public CreateOrEditMaint_serviceDto Maint_service { get; set; }

    }
}