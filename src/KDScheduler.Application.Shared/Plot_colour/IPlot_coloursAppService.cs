using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Plot_colour.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Plot_colour
{
    public interface IPlot_coloursAppService : IApplicationService
    {
        Task<PagedResultDto<GetPlot_coloursForViewDto>> GetAll(GetAllPlot_coloursInput input);

        Task<GetPlot_coloursForViewDto> GetPlot_coloursForView(int id);

        Task<GetPlot_coloursForEditOutput> GetPlot_coloursForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditPlot_coloursDto input);

        Task Delete(EntityDto input);

    }
}