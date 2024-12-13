using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Colour.Dtos
{
    public class ColoursDto : EntityDto
    {
      //  public int id { get; set; }

        public string colour { get; set; }

        public int rgb { get; set; }

        public bool deleted { get; set; }

        public bool special { get; set; }

        public string last_update { get; set; }

    }
}