using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Abp.Application.Services;
using KDScheduler.Calloffs.Dtos;

namespace KDScheduler.Calloffs
{
    public interface ICallOffAppService : IApplicationService
    {
        Task Delete(int Id, int callRef, bool isRemove, bool isSingle);

        Task<List<VscheduleCustomerDto>> GetCustomersByDateRange(
            DateTime startDate,
            DateTime endDate
        );

        Task<List<CalloffDto>> GetAllCallOffsByDateRange(DateTime start, DateTime endDate);
    }
}
