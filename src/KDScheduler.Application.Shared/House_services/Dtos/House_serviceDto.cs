using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.House_services.Dtos
{
    public class House_serviceDto : EntityDto
    {
      //  public int id { get; set; }

        public int serviceID { get; set; }

        public decimal price { get; set; }

        public int houseID { get; set; }

        public string service_name { get; set; }

        public int priority { get; set; }

        public decimal sell { get; set; }

        public bool deleted { get; set; }

        public decimal time { get; set; }

        public bool permetre { get; set; }

        public int qty { get; set; }

        public decimal unit_cost { get; set; }

        public decimal unit_sell { get; set; }

    }
}