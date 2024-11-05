using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Staff_holidays.Dtos
{
    public class Staff_holidayDto : EntityDto
    {
        public int id { get; set; }

        public int staffid { get; set; }

        public DateTime fromdate { get; set; }

        public DateTime todate { get; set; }

        public int bankholidayid { get; set; }

        public int type { get; set; }

        public bool deleted { get; set; }

        public int period { get; set; }

    }
}