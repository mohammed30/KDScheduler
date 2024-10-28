using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Colour.Dtos
{
    public class GetColoursForEditOutput
    {
        public CreateOrEditColoursDto Colours { get; set; }

    }
}