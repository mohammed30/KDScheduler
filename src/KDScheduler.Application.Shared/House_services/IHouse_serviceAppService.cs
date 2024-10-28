using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.House_services.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.House_services
{
    public interface IHouse_serviceAppService : IApplicationService
    {
        Task<PagedResultDto<GetHouse_serviceForViewDto>> GetAll(GetAllHouse_serviceInput input);

        Task<GetHouse_serviceForViewDto> GetHouse_serviceForView(int id);

        Task<GetHouse_serviceForEditOutput> GetHouse_serviceForEdit(EntityDto input);

        Task<List<string>> GetHouse_serviceExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditHouse_serviceDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetHouse_serviceToExcel(GetAllHouse_serviceForExcelInput input);

    }
}