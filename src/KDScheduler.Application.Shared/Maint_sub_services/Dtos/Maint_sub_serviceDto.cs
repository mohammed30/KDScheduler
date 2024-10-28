using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Maint_sub_services.Dtos
{
    public class Maint_sub_serviceDto : EntityDto
    {
        public int ID { get; set; }

        public string sub_service_Name { get; set; }

        public string Service_Name { get; set; }

        public bool deleted { get; set; }

    }
}