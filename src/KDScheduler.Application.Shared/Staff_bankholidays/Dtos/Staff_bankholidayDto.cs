using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Staff_bankholidays.Dtos
{
    public class Staff_bankholidayDto : EntityDto
    {
      //  public int id { get; set; }

        public DateTime fromdate { get; set; }

        public DateTime todate { get; set; }

        public string description { get; set; }

        public bool deleted { get; set; }

    }
}