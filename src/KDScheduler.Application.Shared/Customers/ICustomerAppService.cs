using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Customers.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;
using KDScheduler.Site_Contacts.Dtos;
using KDScheduler.Houses.Dtos;
using KDScheduler.Plots.Dtos;

namespace KDScheduler.Customers
{
    public interface ICustomerAppService : IApplicationService
    {
        Task<PagedResultDto<GetCustomerForViewDto>> GetAll(GetAllCustomerInput input);
        Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers(bool AllFilter,
           bool ActiveCustomersFilter,
           bool InactiveCustomersFilter,
           bool CompleteSiteFilter);
        Task<PagedResultDto<Sites.Dtos.GetSiteForViewDto>> GetSiteDetails(string siteId);
        Task<PagedResultDto<GetSiteContactForViewDto>> GetSiteContact(string siteId);
        Task<PagedResultDto<GetHouseForViewDto>> GetHouseDetails(string siteId);
        Task<PagedResultDto<GetPlotForViewDto>> GetPloteDetails(string siteId);
        //Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServiceeDetails(string siteId);
        Task<PagedResultDto<GetPlotServiceForViewDto>> GetPlotServiceDetails(string siteId);
        //Task<PagedResultDto<GetPlotExtForViewDto>> GetGridDetails(string siteId);
        Task<List<dynamic>> GetGridDetails(string siteId);
        Task<DateTime?> GetscheduledDate(int siteId, int plotId, string serviceName);
        //        Task<PagedResultDto<GetCustomerForViewDto>> SearchCustomers(
        //    string companyName = null,
        //    string siteName = null,
        //    string calloff = null
        //);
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