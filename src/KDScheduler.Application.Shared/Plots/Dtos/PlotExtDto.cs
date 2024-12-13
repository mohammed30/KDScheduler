using System;
using System.Collections.Generic;
using System.Text.Json.Serialization;
using Abp.Application.Services.Dto;

namespace KDScheduler.Plots.Dtos
{
    public class PlotExtDto : EntityDto
    {
        

        //[JsonPropertyName("plot_id")]
        //public int id { get; set; }

        //public int siteid { get; set; }

        public string plot_ref { get; set; }

        //public int houseid { get; set; }

        //public int plot_status { get; set; }

        //public int customerid { get; set; }

        //public bool deleted { get; set; }

        public string house_name { get; set; }
        //public string service_name { get; set; }

        //public int tmp { get; set; }
        //public List<string> additional_services { get; set; }
        // Add dynamic service columns if needed
        public string ExternalFrames { get; set; }
        public string InternalFrames { get; set; }
        public string Sanitary { get; set; }
        public string PartLSkirtings { get; set; }
        public string DoorCanopies { get; set; }
        public string TiledVinylFloors { get; set; }
        public string GarageDoorDet { get; set; }
    }
}