using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Sites.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Sites
{

    public interface ISiteAppService : IApplicationService
    {
        Task<PagedResultDto<GetSiteForViewDto>> GetAll(GetAllSiteInput input);

        Task<GetSiteForEditOutput> GetSiteForEdit(EntityDto input);
        Task<PagedResultDto<GetSiteForViewDto>> GetSiteById(string customerid);
        Task<GetSiteForViewDto> GetSiteForView(int id);
        Task<List<GetSiteForViewDto>> GetSiteDetailsByCustomerIdAsync(string customerId);
        Task<List<string>> GetSiteExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditSiteDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetSiteToExcel(GetAllSiteForExcelInput input);

    }
}