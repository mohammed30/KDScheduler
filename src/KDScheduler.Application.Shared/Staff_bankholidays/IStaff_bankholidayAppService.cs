using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Staff_bankholidays.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Staff_bankholidays
{
    public interface IStaff_bankholidayAppService : IApplicationService
    {
        Task<PagedResultDto<GetStaff_bankholidayForViewDto>> GetAll(GetAllStaff_bankholidayInput input);

        Task<GetStaff_bankholidayForViewDto> GetStaff_bankholidayForView(int id);

        Task<GetStaff_bankholidayForEditOutput> GetStaff_bankholidayForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditStaff_bankholidayDto input);

        Task Delete(EntityDto input);

    }
}