using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Maint_sub_services.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Maint_sub_services
{
    public interface IMaint_sub_serviceAppService : IApplicationService
    {
        Task<PagedResultDto<GetMaint_sub_serviceForViewDto>> GetAll(GetAllMaint_sub_serviceInput input);

        Task<GetMaint_sub_serviceForViewDto> GetMaint_sub_serviceForView(int id);

        Task<GetMaint_sub_serviceForEditOutput> GetMaint_sub_serviceForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditMaint_sub_serviceDto input);

        Task Delete(EntityDto input);

    }
}