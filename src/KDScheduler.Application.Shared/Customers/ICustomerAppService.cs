using System;
using System.Threading.Tasks;
using Abp.Application.Services;
using Abp.Application.Services.Dto;
using KDScheduler.Customers.Dtos;
using KDScheduler.Dto;

using System.Collections.Generic;

namespace KDScheduler.Customers
{
    public interface ICustomerAppService : IApplicationService
    {
        Task<PagedResultDto<GetCustomerForViewDto>> GetAll(GetAllCustomerInput input);
        Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers();

        Task<GetCustomerForViewDto> GetCustomerForView(int id);

        Task<GetCustomerForEditOutput> GetCustomerForEdit(EntityDto input);

        Task<List<string>> GetCustomerExcelColumnsToExcel();

        Task CreateOrEdit(CreateOrEditCustomerDto input);

        Task Delete(EntityDto input);

        Task<FileDto> GetCustomerToExcel(GetAllCustomerForExcelInput input);

    }
}