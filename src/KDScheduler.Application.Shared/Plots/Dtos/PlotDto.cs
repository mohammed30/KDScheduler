using System;
using System.Text.Json.Serialization;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plots.Dtos
{
    public class PlotDto : EntityDto
    {
        //[JsonPropertyName("plot_id")]
        [JsonPropertyName("plotid")]

        public int id { get; set; }

        public int siteid { get; set; }

        public string plot_ref { get; set; }

        public int houseid { get; set; }

        public int plot_status { get; set; }

        public int customerid { get; set; }

        public bool deleted { get; set; }

        public string house_name { get; set; }

        public int tmp { get; set; }

    }
}