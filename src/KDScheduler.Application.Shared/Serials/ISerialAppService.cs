using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Serials.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Serials
{
    public interface ISerialAppService : IApplicationService
    {
        Task<PagedResultDto<GetSerialForViewDto>> GetAll(GetAllSerialInput input);

        Task<GetSerialForViewDto> GetSerialForView(int id);

        Task<GetSerialForEditOutput> GetSerialForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditSerialDto input);

        Task Delete(EntityDto input);

    }
}