using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Plot_services.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Plot_services
{
    public interface IPlot_serviceAppService : IApplicationService
    {
        Task<PagedResultDto<GetPlot_serviceForViewDto>> GetAll(GetAllPlot_serviceInput input);

        Task<GetPlot_serviceForViewDto> GetPlot_serviceForView(int id);

        Task<GetPlot_serviceForEditOutput> GetPlot_serviceForEdit(EntityDto input);
        Task<PagedResultDto<GetPlot_serviceForViewDto>> GetPlot_servicesForCustomer(int customerId);
        Task CreateOrEdit(CreateOrEditPlot_serviceDto input);

        Task Delete(EntityDto input);

    }
}