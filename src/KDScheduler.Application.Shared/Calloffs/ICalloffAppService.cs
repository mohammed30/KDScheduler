using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Calloffs.Dtos;
using KDScheduler.CallOffs.Dtos;

namespace KDScheduler.Calloffs
{
    public interface ICallOffAppService : IApplicationService
    {
        Task<PagedResultDto<GetCalloffForViewDto>> GetAll(GetAllCalloffInput input);

        Task<GetCalloffForEditOutput> GetCallOffForEdit(EntityDto input);

        Task CreateOrEdit(CreateOrEditCalloffDto input);

        Task Delete(int Id, bool isRemove);

        Task<List<VCalloffDto>> GetCancellationCallOffs();

        Task<List<VCalloffDto>> GetOutstandingCallOffs();

        Task<List<VscheduleCustomerDto>> GetCustomersByDateRange(
            DateTime startDate,
            DateTime endDate
        );

        Task<List<CalloffDto>> GetAllCallOffsByDateRange(
            DateTime startDate,
            DateTime endDate,
            string typeView
        );
    }
}
