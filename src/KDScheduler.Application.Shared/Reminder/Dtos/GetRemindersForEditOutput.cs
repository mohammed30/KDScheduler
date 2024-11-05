using System;
using Abp.Application.Services.Dto;
using System.ComponentModel.DataAnnotations;

namespace KDScheduler.Reminder.Dtos
{
    public class GetRemindersForEditOutput
    {
        public CreateOrEditRemindersDto Reminders { get; set; }

    }
}