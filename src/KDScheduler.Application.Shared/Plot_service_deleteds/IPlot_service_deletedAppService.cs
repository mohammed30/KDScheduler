using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Plot_service_deleteds.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Plot_service_deleteds
{
    public interface IPlot_service_deletedAppService : IApplicationService
    {
        Task<PagedResultDto<GetPlot_service_deletedForViewDto>> GetAll(GetAllPlot_service_deletedInput input);

        Task<GetPlot_service_deletedForViewDto> GetPlot_service_deletedForView(int id);

        Task<GetPlot_service_deletedForEditOutput> GetPlot_service_deletedForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditPlot_service_deletedDto input);

        Task Delete(EntityDto input);

    }
}