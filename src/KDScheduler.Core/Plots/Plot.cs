using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities.Auditing;
using Abp.Domain.Entities;

namespace KDScheduler.Plots
{
    [Table("plot")]
    public class Plot : Entity, IMustHaveTenant
    {
        public int TenantId { get; set; }

        [Required]
        public virtual int id { get; set; }

        [Required]
        public virtual int siteid { get; set; }

        [Required]
        [StringLength(PlotConsts.Maxplot_refLength, MinimumLength = PlotConsts.Minplot_refLength)]
        public virtual string plot_ref { get; set; }

        [Required]
        public virtual int houseid { get; set; }

        [Required]
        public virtual int plot_status { get; set; }

        [Required]
        public virtual int customerid { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        [StringLength(PlotConsts.Maxhouse_nameLength, MinimumLength = PlotConsts.Minhouse_nameLength)]
        public virtual string house_name { get; set; }

        [Required]
        public virtual int tmp { get; set; }

    }
}