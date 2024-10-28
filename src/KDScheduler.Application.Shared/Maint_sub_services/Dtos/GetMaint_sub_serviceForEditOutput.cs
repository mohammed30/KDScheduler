using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Maint_sub_services.Dtos
{
    public class GetMaint_sub_serviceForEditOutput
    {
        public CreateOrEditMaint_sub_serviceDto Maint_sub_service { get; set; }

    }
}