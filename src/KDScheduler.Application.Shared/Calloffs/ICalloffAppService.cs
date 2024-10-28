using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Calloffs
{
    public interface ICalloffAppService : IApplicationService
    {
        Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input);

        Task<GetCalloffForEditOutput> GetCalloffForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditCalloffDto input);

        Task Delete(EntityDto input);

    }
}