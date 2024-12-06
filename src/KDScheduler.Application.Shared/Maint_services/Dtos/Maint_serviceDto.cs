using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Maint_services.Dtos
{
    public class Maint_serviceDto : EntityDto
    {
       // public int id { get; set; }

        public string service_name { get; set; }

        public int priority { get; set; }

        public bool include { get; set; }

        public bool deleted { get; set; }

        public bool permetre { get; set; }

        public decimal unit_cost { get; set; }

        public decimal unit_sell { get; set; }

        public bool exclude_no { get; set; }

    }
}