using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Abp.Domain.Entities;

namespace KDScheduler.Staffs
{
    [Table("staff")]
    public class Staff : Entity<int>
    {
        public int TenantId { get; set; }
      //  public long UserId { get; set; }

        // public virtual int Id { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxfirstnameLength, MinimumLength = StaffConsts.MinfirstnameLength)]
        public virtual string firstname { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxlastnameLength, MinimumLength = StaffConsts.MinlastnameLength)]
        public virtual string lastname { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxfullnameLength, MinimumLength = StaffConsts.MinfullnameLength)]
        public virtual string fullname { get; set; }

        [Required]
        public virtual int status { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxmobileLength, MinimumLength = StaffConsts.MinmobileLength)]
        public virtual string mobile { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxemailLength, MinimumLength = StaffConsts.MinemailLength)]
        public virtual string email { get; set; }

        [Required]
        [StringLength(
            StaffConsts.Maxpayrole_refLength,
            MinimumLength = StaffConsts.Minpayrole_refLength
        )]
        public virtual string payrole_ref { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxpositionLength, MinimumLength = StaffConsts.MinpositionLength)]
        public virtual string position { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxusernameLength, MinimumLength = StaffConsts.MinusernameLength)]
        public virtual string username { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxpasswordLength, MinimumLength = StaffConsts.MinpasswordLength)]
        public virtual string password { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxtitleLength, MinimumLength = StaffConsts.MintitleLength)]
        public virtual string title { get; set; }

        [Required]
        public virtual int applicator { get; set; }

        [Required]
        public virtual int admin { get; set; }

        [Required]
        public virtual int holidays { get; set; }

        [Required]
        public virtual decimal holidays_booked { get; set; }

        [Required]
        public virtual decimal holidays_ill { get; set; }

        [StringLength(StaffConsts.MaxinitialsLength, MinimumLength = StaffConsts.MininitialsLength)]
        public virtual string initials { get; set; }

        [Required]
        public virtual DateTime started { get; set; }

        [Required]
        public virtual DateTime ended { get; set; }

        [Required]
        public virtual decimal wage { get; set; }

        [Required]
        public virtual int wagetype { get; set; }

        [Required]
        public virtual bool deleted { get; set; }
    }
}
