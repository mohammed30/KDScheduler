using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Plot_service_deleteds.Dtos
{
    public class CreateOrEditPlot_service_deletedDto : EntityDto<int?>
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
        [StringLength(Plot_service_deletedConsts.Maxservice_nameLength, MinimumLength = Plot_service_deletedConsts.Minservice_nameLength)]
        public string service_name { get; set; }

        [Required]
        public int priority { get; set; }

        [Required]
        public int plotid { get; set; }

        [Required]
        public int jobid { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public int assignedid { get; set; }

        [Required]
        public DateTime scheduled { get; set; }

        [Required]
        public DateTime completed { get; set; }

        [Required]
        public decimal sell { get; set; }

        [Required]
        public decimal time { get; set; }

        [Required]
        public int calloffid_remove { get; set; }

        [StringLength(Plot_service_deletedConsts.MaxassignedLength, MinimumLength = Plot_service_deletedConsts.MinassignedLength)]
        public string assigned { get; set; }

        [Required]
        public int callref { get; set; }

        [Required]
        [StringLength(Plot_service_deletedConsts.MaxinisitalsLength, MinimumLength = Plot_service_deletedConsts.MininisitalsLength)]
        public string inisitals { get; set; }

        [Required]
        public bool permetre { get; set; }

        [Required]
        public int qty { get; set; }

        [Required]
        public decimal unit_cost { get; set; }

        [Required]
        public int qty_complete { get; set; }

        [Required]
        public bool duplicated { get; set; }

        [Required]
        public int origid { get; set; }

    }
}