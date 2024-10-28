using System;
using Abp.Application.Services.Dto;

namespace KDScheduler.Jobs.Dtos
{
    public class JobDto : EntityDto
    {
        public int id { get; set; }

        public DateTime date_due { get; set; }

        public DateTime date_entered { get; set; }

        public DateTime date_complete { get; set; }

        public int booked_by { get; set; }

        public int staff_nominated { get; set; }

        public int staff_completed { get; set; }

        public int status { get; set; }

        public string @ref { get; set; }

    public string notes { get; set; }

}
}