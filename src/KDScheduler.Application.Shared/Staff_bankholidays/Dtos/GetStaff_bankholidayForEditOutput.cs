using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Staff_bankholidays.Dtos
{
    public class GetStaff_bankholidayForEditOutput
    {
        public CreateOrEditStaff_bankholidayDto Staff_bankholiday { get; set; }

    }
}