using System;
using System.Collections;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Dto;
using KDScheduler.Staffs.Dtos;

namespace KDScheduler.Staffs
{
    public interface IStaffAppService : IApplicationService
    {
        Task<PagedResultDto<GetStaffForViewDto>> GetAll(GetAllStaffInput input);

        Task<GetStaffForViewDto> GetStaffForView(int id);

        Task<GetStaffForEditOutput> GetStaffForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditStaffDto input);

        Task Delete(EntityDto input);
        Task<List<StaffDto>> GetApplicators(bool showDeletedApplicators);
    }
}
