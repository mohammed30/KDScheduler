using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Staff_holidays.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Staff_holidays
{
    public interface IStaff_holidayAppService : IApplicationService
    {
        Task<PagedResultDto<GetStaff_holidayForViewDto>> GetAll(GetAllStaff_holidayInput input);

        Task<GetStaff_holidayForViewDto> GetStaff_holidayForView(int id);

        Task<GetStaff_holidayForEditOutput> GetStaff_holidayForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditStaff_holidayDto input);

        Task Delete(EntityDto input);

    }
}