using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Audits.Dtos
{
    public class CreateOrEditAuditDto : EntityDto<int?>
    {

        [Required]
        public int id { get; set; }

        [Required]
        public int siteid { get; set; }

        [Required]
        public int plotid { get; set; }

        [Required]
        public int callref { get; set; }

        [Required]
        public int calloffid { get; set; }

        [Required]
        public int staffid { get; set; }

        [Required]
        [StringLength(AuditConsts.MaxfullnameLength, MinimumLength = AuditConsts.MinfullnameLength)]
        public string fullname { get; set; }

        [Required]
        [StringLength(AuditConsts.MaxdescriptionLength, MinimumLength = AuditConsts.MindescriptionLength)]
        public string description { get; set; }

        [Required]
        public DateTime date { get; set; }

        [Required]
        public int customerid { get; set; }

        [Required]
        public int type { get; set; }

        [StringLength(AuditConsts.MaxfulldescriptionLength, MinimumLength = AuditConsts.MinfulldescriptionLength)]
        public string fulldescription { get; set; }

    }
}