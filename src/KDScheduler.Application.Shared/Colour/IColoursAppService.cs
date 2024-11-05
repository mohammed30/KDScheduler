using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Colour.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Colour
{
    public interface IColoursAppService : IApplicationService
    {
        Task<PagedResultDto<GetColoursForViewDto>> GetAll(GetAllColoursInput input);

        Task<GetColoursForViewDto> GetColoursForView(int id);

        Task<GetColoursForEditOutput> GetColoursForEdit(EntityDto input);

        Task<List<string>> GetColoursExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditColoursDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetColoursToExcel(GetAllColoursForExcelInput input);

    }
}