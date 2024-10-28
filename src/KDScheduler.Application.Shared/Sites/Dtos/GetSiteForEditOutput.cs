using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Sites.Dtos
{
    public class GetSiteForEditOutput
    {
        public CreateOrEditSiteDto Site { get; set; }

    }
}