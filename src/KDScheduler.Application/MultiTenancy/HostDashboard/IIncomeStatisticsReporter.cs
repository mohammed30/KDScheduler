using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using KDScheduler.MultiTenancy.HostDashboard.Dto;

namespace KDScheduler.MultiTenancy.HostDashboard
{
    public interface IIncomeStatisticsService
    {
        Task<List<IncomeStastistic>> GetIncomeStatisticsData(DateTime startDate, DateTime endDate,
            ChartDateInterval dateInterval);
    }
}