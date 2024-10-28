using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plot_colour.Dtos
{
    public class Plot_coloursDto : EntityDto
    {
        public int ID { get; set; }

        public string Service_name { get; set; }

        public string Sub_Service_Name { get; set; }

        public int Colour_ID { get; set; }

        public int plotid { get; set; }

    }
}