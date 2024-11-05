using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staffs.Dtos
{
    public class GetStaffForEditOutput
    {
        public CreateOrEditStaffDto Staff { get; set; }

    }
}