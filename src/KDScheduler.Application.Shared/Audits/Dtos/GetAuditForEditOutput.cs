using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Audits.Dtos
{
    public class GetAuditForEditOutput
    {
        public CreateOrEditAuditDto Audit { get; set; }

    }
}