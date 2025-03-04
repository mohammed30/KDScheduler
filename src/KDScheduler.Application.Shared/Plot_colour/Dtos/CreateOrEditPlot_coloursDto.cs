using System;
using System.ComponentModel.DataAnnotations;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_colour.Dtos
{
    public class CreateOrEditPlot_coloursDto : EntityDto<int?>
    {
        [Required]

        public string Service_name { get; set; }

        //[Required]

        public string Sub_Service_Name { get; set; }

        [Required]
        public int Colour_ID { get; set; }

        [Required]
        public int plotid { get; set; }
    }
}
