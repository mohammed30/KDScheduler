using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using Abp.Application.Services.Dto;
using Abp.Authorization;
using Abp.Domain.Repositories;
using Abp.Linq.Extensions;
using KDScheduler.Authorization;
using KDScheduler.Customers.Dtos;
using KDScheduler.Customers.Exporting;
using KDScheduler.Dto;
using KDScheduler.Exporting;
using Microsoft.EntityFrameworkCore;

namespace KDScheduler.Customers;

[AbpAuthorize(AppPermissions.Pages_Customer)]
public class CustomerAppService : KDSchedulerAppServiceBase, ICustomerAppService
{
    private readonly IRepository<Customer> _customerRepository;
    private readonly ICustomerExcelExporter _customerExcelExporter;

    public CustomerAppService(
        IRepository<Customer> customerRepository,
        ICustomerExcelExporter customerExcelExporter
    )
    {
        _customerRepository = customerRepository;
        _customerExcelExporter = customerExcelExporter;
    }

    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetAll(
        GetAllCustomerInput input
    )
    {
        var filteredCustomer = _customerRepository
            .GetAll()
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.company.Contains(input.Filter)
                    || e.address_1.Contains(input.Filter)
                    || e.address_2.Contains(input.Filter)
                    || e.address_3.Contains(input.Filter)
                    || e.address_4.Contains(input.Filter)
                    || e.address_5.Contains(input.Filter)
                    || e.telephone.Contains(input.Filter)
                    || e.mobile.Contains(input.Filter)
                    || e.contact.Contains(input.Filter)
                    || e.email.Contains(input.Filter)
                    || e.notes.Contains(input.Filter)
                    || e.fax.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.companyFilter),
                e => e.company.Contains(input.companyFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_1Filter),
                e => e.address_1.Contains(input.address_1Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_2Filter),
                e => e.address_2.Contains(input.address_2Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_3Filter),
                e => e.address_3.Contains(input.address_3Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_4Filter),
                e => e.address_4.Contains(input.address_4Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_5Filter),
                e => e.address_5.Contains(input.address_5Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.telephoneFilter),
                e => e.telephone.Contains(input.telephoneFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.mobileFilter),
                e => e.mobile.Contains(input.mobileFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.contactFilter),
                e => e.contact.Contains(input.contactFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.emailFilter),
                e => e.email.Contains(input.emailFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.faxFilter),
                e => e.fax.Contains(input.faxFilter)
            )
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            );

        var pagedAndFilteredCustomer = filteredCustomer
            .OrderBy(input.Sorting ?? "id asc")
            .PageBy(input);

        var customer =
            from o in pagedAndFilteredCustomer
            select new
            {
                o.Id,
                o.company,
                o.address_1,
                o.address_2,
                o.address_3,
                o.address_4,
                o.address_5,
                o.telephone,
                o.mobile,
                o.contact,
                o.email,
                o.notes,
                o.status,
                o.fax,
                o.deleted,
            };

        var totalCount = await filteredCustomer.CountAsync();

        var dbList = await customer.ToListAsync();
        var results = new List<GetCustomerForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetCustomerForViewDto()
            {
                Customer = new CustomerDto
                {
                    //id = o.Id,
                    CustomerId=o.Id,
                    company = o.company,
                    address_1 = o.address_1,
                    address_2 = o.address_2,
                    address_3 = o.address_3,
                    address_4 = o.address_4,
                    address_5 = o.address_5,
                    telephone = o.telephone,
                    mobile = o.mobile,
                    contact = o.contact,
                    email = o.email,
                    notes = o.notes,
                    status = o.status,
                    fax = o.fax,
                    deleted = o.deleted,
                    Id = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetAllCustomers()
    {
        var filteredCustomer = _customerRepository
            .GetAll();
        //.GetAll().Where(x => x.deleted == false);

      
        var pagedAndFilteredCustomer = filteredCustomer;
        var customer =
            from o in pagedAndFilteredCustomer
            select new
            {
                o.Id,
                o.company,
                o.address_1,
                o.address_2,
                o.address_3,
                o.address_4,
                o.address_5,
                o.telephone,
                o.mobile,
                o.contact,
                o.email,
                o.notes,
                o.status,
                o.fax,
                o.deleted,
            };

        var totalCount = await filteredCustomer.CountAsync();

        var dbList = await customer.ToListAsync();
        var results = new List<GetCustomerForViewDto>();

        foreach (var o in dbList)
        {
            var res = new GetCustomerForViewDto()
            {
                Customer = new CustomerDto
                {
                    //id = o.Id,
                    company = o.company,
                    address_1 = o.address_1,
                    address_2 = o.address_2,
                    address_3 = o.address_3,
                    address_4 = o.address_4,
                    address_5 = o.address_5,
                    telephone = o.telephone,
                    mobile = o.mobile,
                    contact = o.contact,
                    email = o.email,
                    notes = o.notes,
                    status = o.status,
                    fax = o.fax,
                    deleted = o.deleted,
                    CustomerId = o.Id,
                },
            };

            results.Add(res);
        }

        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
    }
//    public virtual async Task<PagedResultDto<GetCustomerForViewDto>> GetCustomersFilterd(
//  GetAllCustomerInput input
//)
//    {
//        var filteredCustomer = _customerRepository
//            .GetAll()
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.Filter),
//                e =>
//                    false
//                    || e.company.Contains(input.Filter)
//                    || e.address_1.Contains(input.Filter)
//                    || e.address_2.Contains(input.Filter)
//                    || e.address_3.Contains(input.Filter)
//                    || e.address_4.Contains(input.Filter)
//                    || e.address_5.Contains(input.Filter)
//                    || e.telephone.Contains(input.Filter)
//                    || e.mobile.Contains(input.Filter)
//                    || e.contact.Contains(input.Filter)
//                    || e.email.Contains(input.Filter)
//                    || e.notes.Contains(input.Filter)
//                    || e.fax.Contains(input.Filter)
//            )
//            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
//            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.companyFilter),
//                e => e.company.Contains(input.companyFilter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.address_1Filter),
//                e => e.address_1.Contains(input.address_1Filter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.address_2Filter),
//                e => e.address_2.Contains(input.address_2Filter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.address_3Filter),
//                e => e.address_3.Contains(input.address_3Filter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.address_4Filter),
//                e => e.address_4.Contains(input.address_4Filter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.address_5Filter),
//                e => e.address_5.Contains(input.address_5Filter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.telephoneFilter),
//                e => e.telephone.Contains(input.telephoneFilter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.mobileFilter),
//                e => e.mobile.Contains(input.mobileFilter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.contactFilter),
//                e => e.contact.Contains(input.contactFilter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.emailFilter),
//                e => e.email.Contains(input.emailFilter)
//            )
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.notesFilter),
//                e => e.notes.Contains(input.notesFilter)
//            )
//            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
//            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
//            .WhereIf(
//                !string.IsNullOrWhiteSpace(input.faxFilter),
//                e => e.fax.Contains(input.faxFilter)
//            )
//            .WhereIf(
//                input.deletedFilter.HasValue && input.deletedFilter > -1,
//                e =>
//                    (input.deletedFilter == 1 && e.deleted)
//                    || (input.deletedFilter == 0 && !e.deleted)
//            );

//        var pagedAndFilteredCustomer = filteredCustomer
//            .OrderBy(input.Sorting ?? "id asc")
//            .PageBy(input);

//        var customer =
//            from o in pagedAndFilteredCustomer
//            select new
//            {
//                o.Id,
//                o.company,
//                o.address_1,
//                o.address_2,
//                o.address_3,
//                o.address_4,
//                o.address_5,
//                o.telephone,
//                o.mobile,
//                o.contact,
//                o.email,
//                o.notes,
//                o.status,
//                o.fax,
//                o.deleted,
//            };

//        var totalCount = await filteredCustomer.CountAsync();

//        var dbList = await customer.ToListAsync();
//        var results = new List<GetCustomerForViewDto>();

//        foreach (var o in dbList)
//        {
//            var res = new GetCustomerForViewDto()
//            {
//                Customer = new CustomerDto
//                {
//                    id = o.Id,
//                    company = o.company,
//                    address_1 = o.address_1,
//                    address_2 = o.address_2,
//                    address_3 = o.address_3,
//                    address_4 = o.address_4,
//                    address_5 = o.address_5,
//                    telephone = o.telephone,
//                    mobile = o.mobile,
//                    contact = o.contact,
//                    email = o.email,
//                    notes = o.notes,
//                    status = o.status,
//                    fax = o.fax,
//                    deleted = o.deleted,
//                    Id = o.Id,
//                },
//            };

//            results.Add(res);
//        }

//        return new PagedResultDto<GetCustomerForViewDto>(totalCount, results);
//    }
    public virtual async Task<GetCustomerForViewDto> GetCustomerForView(int id)
    {
        var customer = await _customerRepository.GetAsync(id);

        var output = new GetCustomerForViewDto
        {
            Customer = ObjectMapper.Map<CustomerDto>(customer),
        };

        return output;
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Edit)]
    public virtual async Task<GetCustomerForEditOutput> GetCustomerForEdit(EntityDto input)
    {
        var customer = await _customerRepository.FirstOrDefaultAsync(input.Id);

        var output = new GetCustomerForEditOutput
        {
            Customer = ObjectMapper.Map<CreateOrEditCustomerDto>(customer),
        };

        return output;
    }

    public virtual async Task CreateOrEdit(CreateOrEditCustomerDto input)
    {
        if (input.Id == null)
        {
            await Create(input);
        }
        else
        {
            await Update(input);
        }
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Create)]
    protected virtual async Task Create(CreateOrEditCustomerDto input)
    {
        var customer = ObjectMapper.Map<Customer>(input);

        //if (AbpSession.TenantId != null)
        //{
        //    customer.TenantId = (int)AbpSession.TenantId;
        //}

        await _customerRepository.InsertAsync(customer);
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Edit)]
    protected virtual async Task Update(CreateOrEditCustomerDto input)
    {
        var customer = await _customerRepository.FirstOrDefaultAsync((int)input.Id);
        ObjectMapper.Map(input, customer);
    }

    [AbpAuthorize(AppPermissions.Pages_Customer_Delete)]
    public virtual async Task Delete(EntityDto input)
    {
        await _customerRepository.DeleteAsync(input.Id);
    }

    public virtual async Task<FileDto> GetCustomerToExcel(GetAllCustomerForExcelInput input)
    {
        var filteredCustomer = (await _customerRepository.GetAllReadonlyAsync())
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.Filter),
                e =>
                    false
                    || e.company.Contains(input.Filter)
                    || e.address_1.Contains(input.Filter)
                    || e.address_2.Contains(input.Filter)
                    || e.address_3.Contains(input.Filter)
                    || e.address_4.Contains(input.Filter)
                    || e.address_5.Contains(input.Filter)
                    || e.telephone.Contains(input.Filter)
                    || e.mobile.Contains(input.Filter)
                    || e.contact.Contains(input.Filter)
                    || e.email.Contains(input.Filter)
                    || e.notes.Contains(input.Filter)
                    || e.fax.Contains(input.Filter)
            )
            .WhereIf(input.MinidFilter != null, e => e.Id >= input.MinidFilter)
            .WhereIf(input.MaxidFilter != null, e => e.Id <= input.MaxidFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.companyFilter),
                e => e.company.Contains(input.companyFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_1Filter),
                e => e.address_1.Contains(input.address_1Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_2Filter),
                e => e.address_2.Contains(input.address_2Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_3Filter),
                e => e.address_3.Contains(input.address_3Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_4Filter),
                e => e.address_4.Contains(input.address_4Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.address_5Filter),
                e => e.address_5.Contains(input.address_5Filter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.telephoneFilter),
                e => e.telephone.Contains(input.telephoneFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.mobileFilter),
                e => e.mobile.Contains(input.mobileFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.contactFilter),
                e => e.contact.Contains(input.contactFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.emailFilter),
                e => e.email.Contains(input.emailFilter)
            )
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.notesFilter),
                e => e.notes.Contains(input.notesFilter)
            )
            .WhereIf(input.MinstatusFilter != null, e => e.status >= input.MinstatusFilter)
            .WhereIf(input.MaxstatusFilter != null, e => e.status <= input.MaxstatusFilter)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.faxFilter),
                e => e.fax.Contains(input.faxFilter)
            )
            .WhereIf(
                input.deletedFilter.HasValue && input.deletedFilter > -1,
                e =>
                    (input.deletedFilter == 1 && e.deleted)
                    || (input.deletedFilter == 0 && !e.deleted)
            );

        var query = (
            from o in filteredCustomer
            select new GetCustomerForViewDto()
            {
                Customer = new CustomerDto
                {
                    CustomerId = o.Id,
                    company = o.company,
                    address_1 = o.address_1,
                    address_2 = o.address_2,
                    address_3 = o.address_3,
                    address_4 = o.address_4,
                    address_5 = o.address_5,
                    telephone = o.telephone,
                    mobile = o.mobile,
                    contact = o.contact,
                    email = o.email,
                    notes = o.notes,
                    status = o.status,
                    fax = o.fax,
                    deleted = o.deleted,
                    //Id = o.Id,
                },
            }
        );

        var customerListDtos = await query.ToListAsync();

        return _customerExcelExporter.ExportToFile(customerListDtos, input.SelectedColumns);
    }

    public async Task<List<string>> GetCustomerExcelColumnsToExcel()
    {
        return await Task.FromResult(EntityExportHelper.GetEntityColumnNames<CustomerDto>());
    }
}
