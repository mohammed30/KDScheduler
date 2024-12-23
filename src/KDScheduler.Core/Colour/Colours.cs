using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.Colour
{
    [Table("colours")]
    public class Colours : Entity
    {
        public int TenantId { get; set; }

        [Required]
        [StringLength(ColoursConsts.MaxcolourLength, MinimumLength = ColoursConsts.MincolourLength)]
        public virtual string colour { get; set; }

        [Required]
        public virtual int rgb { get; set; }

        [Required]
        public virtual bool deleted { get; set; }

        [Required]
        public virtual bool special { get; set; }

        [StringLength(
            ColoursConsts.Maxlast_updateLength,
            MinimumLength = ColoursConsts.Minlast_updateLength
        )]
        [Timestamp]
        public virtual byte[] last_update { get; set; }
    }
}
