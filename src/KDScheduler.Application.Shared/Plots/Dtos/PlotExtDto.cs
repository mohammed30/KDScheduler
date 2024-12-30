using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plots.Dtos
{
    public class PlotExtDto : EntityDto
    {
        // Fixed properties
        public string plot_ref { get; set; }
        public string house_name { get; set; }

        // Dynamic properties
        public Dictionary<string, string> DynamicProperties { get; set; } = new Dictionary<string, string>();

        // Method to add a dynamic property
        public void AddDynamicProperty(string key, string value)
        {
            if (!string.IsNullOrWhiteSpace(key))
            {
                DynamicProperties[key] = value;
            }
        }

        // Method to retrieve a dynamic property
        public string GetDynamicProperty(string key)
        {
            return DynamicProperties.ContainsKey(key) ? DynamicProperties[key] : null;
        }
    }
}