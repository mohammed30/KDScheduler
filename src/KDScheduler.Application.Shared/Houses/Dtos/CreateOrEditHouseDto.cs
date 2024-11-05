using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Houses.Dtos
{
    public class CreateOrEditHouseDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        [StringLength(HouseConsts.Maxhouse_nameLength, MinimumLength = HouseConsts.Minhouse_nameLength)]
        public string house_name { get; set; }

        [Required]
        public int customerid { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        public bool deleted { get; set; }

    }
}