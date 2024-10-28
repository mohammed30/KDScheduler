using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Plot_colour
{
    [Table("plot_colours")]
    public class Plot_colours : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int ID { get; set; }

        [Required]
        [StringLength(Plot_coloursConsts.MaxService_nameLength, MinimumLength = Plot_coloursConsts.MinService_nameLength)]
        public virtual string Service_name { get; set; }

        [Required]
        [StringLength(Plot_coloursConsts.MaxSub_Service_NameLength, MinimumLength = Plot_coloursConsts.MinSub_Service_NameLength)]
        public virtual string Sub_Service_Name { get; set; }

        [Required]
        public virtual int Colour_ID { get; set; }

        [Required]
        public virtual int plotid { get; set; }

    }
}