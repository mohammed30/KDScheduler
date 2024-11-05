using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Serials.Dtos
{
    public class SerialDto : EntityDto
    {
        public string keyname { get; set; }

        public int value { get; set; }

    }
}