using System;
using System.Collections.Generic;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.CallOffs.Dtos;
using KDScheduler.Customers.Dtos;
using KDScheduler.Dto;
using KDScheduler.Houses.Dtos;
using KDScheduler.Plots.Dtos;
using KDScheduler.Site_Contacts.Dtos;

namespace KDScheduler.Customers
{
    public interface ICustomerAppService : IApplicationService
    {
        Task<PagedResultDto<GetCustomerForViewDto>> GetAll(GetAllCustomerInput input);
        Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers(
            bool allFilter,
            bool activeCustomersFilter,
            bool inactiveCustomersFilter,
            bool completeSiteFilter
        );
        Task<PagedResultDto<Sites.Dtos.GetSiteForViewDto>> GetSiteDetails(string siteId);
        Task<PagedResultDto<GetSiteContactForViewDto>> GetSiteContact(string siteId);
        Task<PagedResultDto<GetHouseForViewDto>> GetHouseDetails(string siteId);
        Task<PagedResultDto<GetPlotForViewDto>> GetPloteDetails(string siteId);
        Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServiceDetails(string siteId);
        Task<PagedResultDto<GetCalloffForViewDto>> GetCalloffDetails(string calloffid);
        Task<List<dynamic>> GetGridDetails(string siteId);
        Task<PagedResultDto<GetCalloffForEditOutput>> GetAuditLogForSite(string siteId);
        //Task<bool> getDisabledOnOffStatus(string siteId);
        bool getDisabledOnOffStatus(string siteId);
        //Task UpdateDisabled(string siteId, string Switch);
        //Task UpdateDisabled([FromBody] UpdateDisabledInput input);
        Task<PagedResultDto<GetCalloffForEditOutput>> GetCallOffEdit(string siteId);
        Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServicesById(string plotid);
        Task<DateTime?> GetscheduledDate(int siteId, int plotId, string serviceName);
        Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCompanyName(string companyName);
        Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersBySiteName(string siteName);
        Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomersByCalloff(string calloff);
        Task<GetCustomerForViewDto> GetCustomerForView(int id);
        Task<GetCustomerForEditOutput> GetCustomerForEdit(EntityDto input);
        Task<List<string>> GetCustomerExcelColumnsToExcel();
        Task CreateOrEdit(CreateOrEditCustomerDto input);
        Task Delete(EntityDto input);
        Task<FileDto> GetCustomerToExcel(GetAllCustomerForExcelInput input);
    }
}
