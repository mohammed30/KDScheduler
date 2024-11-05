using System;
using System.Text.Json.Serialization;
using Abp.Application.Services.Dto;

namespace KDScheduler.Customers.Dtos
{
    public class CustomerDto : EntityDto
    {
        //public int id { get; set; }
        //[JsonPropertyName("id")]
        //public int id { get; set; }

        [JsonPropertyName("customer_id")]
        public int CustomerId { get; set; }
        public string company { get; set; }

        public string address_1 { get; set; }

        public string address_2 { get; set; }

        public string address_3 { get; set; }

        public string address_4 { get; set; }

        public string address_5 { get; set; }

        public string telephone { get; set; }

        public string mobile { get; set; }

        public string contact { get; set; }

        public string email { get; set; }

        public string notes { get; set; }

        public int status { get; set; }

        public string fax { get; set; }

        public bool deleted { get; set; }

    }
}