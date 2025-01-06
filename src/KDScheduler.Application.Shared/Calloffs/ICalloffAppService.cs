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
        Task CreateOrEdit(CreateOrEditCalloffDto input);

        Task Delete(int Id, int callRef, bool isRemove, bool isSingle);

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
