using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staff_holidays.Dtos
{
    public class GetStaff_holidayForEditOutput
    {
        public CreateOrEditStaff_holidayDto Staff_holiday { get; set; }

    }
}