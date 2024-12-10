using System;
using System.Text.Json.Serialization;
using Abp.Application.Services.Dto;

namespace KDScheduler.Houses.Dtos
{
    public class HouseDto : EntityDto
    {
        [JsonPropertyName("house_id")]
        public int id { get; set; }

        public string house_name { get; set; }

        public int customerid { get; set; }

        public int siteid { get; set; }

        public bool deleted { get; set; }

    }
}