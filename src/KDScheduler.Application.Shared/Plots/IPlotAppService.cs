using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Plots.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Plots
{
    public interface IPlotAppService : IApplicationService
    {
        Task<PagedResultDto<GetPlotForViewDto>> GetAll(GetAllPlotInput input);

        Task<GetPlotForViewDto> GetPlotForView(int id);

        Task<GetPlotForEditOutput> GetPlotForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditPlotDto input);

        Task Delete(EntityDto input);

    }
}