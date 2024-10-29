using System;
using System.ComponentModel.DataAnnotations;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_colour.Dtos
{
    public class CreateOrEditPlot_coloursDto : EntityDto<int?>
    {
        [Required]
        [StringLength(
            Plot_coloursConsts.MaxService_nameLength,
            MinimumLength = Plot_coloursConsts.MinService_nameLength
        )]
        public string Service_name { get; set; }

        [Required]
        [StringLength(
            Plot_coloursConsts.MaxSub_Service_NameLength,
            MinimumLength = Plot_coloursConsts.MinSub_Service_NameLength
        )]
        public string Sub_Service_Name { get; set; }

        [Required]
        public int Colour_ID { get; set; }

        [Required]
        public int plotid { get; set; }
    }
}
