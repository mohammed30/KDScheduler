using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Maint_services.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Maint_services
{
    public interface IMaint_serviceAppService : IApplicationService
    {
        Task<PagedResultDto<GetMaint_serviceForViewDto>> GetAll(GetAllMaint_serviceInput input);

       // Task<GetMaint_serviceForViewDto> GetMaint_serviceForView(int id);

        Task<GetMaint_serviceForEditOutput> GetMaint_serviceForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditMaint_serviceDto input);

        Task Delete(EntityDto input);

    }
}