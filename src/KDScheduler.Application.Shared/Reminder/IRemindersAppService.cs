using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Reminder.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Reminder
{
    public interface IRemindersAppService : IApplicationService
    {
        Task<PagedResultDto<GetRemindersForViewDto>> GetAll(GetAllRemindersInput input);

        Task<GetRemindersForViewDto> GetRemindersForView(int id);

        Task<GetRemindersForEditOutput> GetRemindersForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditRemindersDto input);

        Task Delete(EntityDto input);

    }
}