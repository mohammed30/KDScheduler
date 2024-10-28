using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.House_services.Dtos
{
    public class CreateOrEditHouse_serviceDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int serviceID { get; set; }

        [Required]
        public decimal price { get; set; }

        [Required]
        public int houseID { get; set; }

        [Required]
        [StringLength(House_serviceConsts.Maxservice_nameLength, MinimumLength = House_serviceConsts.Minservice_nameLength)]
        public string service_name { get; set; }

        [Required]
        public int priority { get; set; }

        [Required]
        public decimal sell { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public decimal time { get; set; }

        [Required]
        public bool permetre { get; set; }

        [Required]
        public int qty { get; set; }

        [Required]
        public decimal unit_cost { get; set; }

        [Required]
        public decimal unit_sell { get; set; }

    }
}