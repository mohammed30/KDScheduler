using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Audits.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Audits
{
    public interface IAuditAppService : IApplicationService
    {
        Task<PagedResultDto<GetAuditForViewDto>> GetAll(GetAllAuditInput input);

        Task<GetAuditForViewDto> GetAuditForView(int id);

        Task<GetAuditForEditOutput> GetAuditForEdit(EntityDto input);

        Task<List<string>> GetAuditExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditAuditDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetAuditToExcel(GetAllAuditForExcelInput input);

    }
}