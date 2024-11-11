using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staffs.Dtos
{
    public class CreateOrEditStaffDto : EntityDto<int?>
    {

      //  [Required]
       // public int id { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxfirstnameLength, MinimumLength = StaffConsts.MinfirstnameLength)]
        public string firstname { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxlastnameLength, MinimumLength = StaffConsts.MinlastnameLength)]
        public string lastname { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxfullnameLength, MinimumLength = StaffConsts.MinfullnameLength)]
        public string fullname { get; set; }

        [Required]
        public int status { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxmobileLength, MinimumLength = StaffConsts.MinmobileLength)]
        public string mobile { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxemailLength, MinimumLength = StaffConsts.MinemailLength)]
        public string email { get; set; }

        [Required]
        [StringLength(StaffConsts.Maxpayrole_refLength, MinimumLength = StaffConsts.Minpayrole_refLength)]
        public string payrole_ref { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxpositionLength, MinimumLength = StaffConsts.MinpositionLength)]
        public string position { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxusernameLength, MinimumLength = StaffConsts.MinusernameLength)]
        public string username { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxpasswordLength, MinimumLength = StaffConsts.MinpasswordLength)]
        public string password { get; set; }

        [Required]
        [StringLength(StaffConsts.MaxtitleLength, MinimumLength = StaffConsts.MintitleLength)]
        public string title { get; set; }

        [Required]
        public int applicator { get; set; }

        [Required]
        public int admin { get; set; }

        [Required]
        public int holidays { get; set; }

        [Required]
        public decimal holidays_booked { get; set; }

        [Required]
        public decimal holidays_ill { get; set; }

        [StringLength(StaffConsts.MaxinitialsLength, MinimumLength = StaffConsts.MininitialsLength)]
        public string initials { get; set; }

        [Required]
        public DateTime started { get; set; }

        [Required]
        public DateTime ended { get; set; }

        [Required]
        public decimal wage { get; set; }

        [Required]
        public int wagetype { get; set; }

        [Required]
        public bool deleted { get; set; }

    }
}