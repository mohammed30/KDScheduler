using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Jobs.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Jobs
{
    public interface IJobAppService : IApplicationService
    {
        Task<PagedResultDto<GetJobForViewDto>> GetAll(GetAllJobInput input);

        Task<GetJobForViewDto> GetJobForView(int id);

        Task<GetJobForEditOutput> GetJobForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditJobDto input);

        Task Delete(EntityDto input);

    }
}