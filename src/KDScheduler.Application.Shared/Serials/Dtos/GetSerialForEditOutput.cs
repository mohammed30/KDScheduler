using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Serials.Dtos
{
    public class GetSerialForEditOutput
    {
        public CreateOrEditSerialDto Serial { get; set; }

    }
}