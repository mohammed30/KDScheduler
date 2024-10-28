using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Houses.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Houses
{
    public interface IHouseAppService : IApplicationService
    {
        Task<PagedResultDto<GetHouseForViewDto>> GetAll(GetAllHouseInput input);

        Task<GetHouseForViewDto> GetHouseForView(int id);

        Task<GetHouseForEditOutput> GetHouseForEdit(EntityDto input);

        Task<List<string>> GetHouseExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditHouseDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetHouseToExcel(GetAllHouseForExcelInput input);

    }
}