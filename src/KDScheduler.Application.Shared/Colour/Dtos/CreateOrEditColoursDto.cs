using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Colour.Dtos
{
    public class CreateOrEditColoursDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        [StringLength(ColoursConsts.MaxcolourLength, MinimumLength = ColoursConsts.MincolourLength)]
        public string colour { get; set; }

        [Required]
        public int rgb { get; set; }

        [Required]
        public bool deleted { get; set; }

        [Required]
        public bool special { get; set; }

        [StringLength(ColoursConsts.Maxlast_updateLength, MinimumLength = ColoursConsts.Minlast_updateLength)]
        public string last_update { get; set; }

    }
}